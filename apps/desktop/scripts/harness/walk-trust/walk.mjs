// THE UNLUCKY WRITER'S WALK (TRUST; Fable, Dec 25, 1:38 pm: "every lane is one writer for an afternoon"): Trash, Undo everywhere, two windows on one Page, signing out in the middle, a dead network.
// One writer, from an empty account on the real server and a real database, with no reload between places. It is a walk, not a check: it says what it saw (SAW lines), takes a picture at each place,
// and marks only the things no writer may lose. Not run by itself (a subfolder); walk-trust-*-dec25.mjs runs it for one look. A hosted runner only.
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');

export async function walk(theme, look, NAME, size) {
  if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
    say('Not a hosted runner: there is no Postgres here to start, so nothing is walked.');
    say(`\n${NAME}: PASS (0 checks: skipped off a hosted runner)`);
    process.exit(0);
  }
  Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
  const { withHarness } = await import('../../runtime-verify.mjs');
  const here = path.dirname(fileURLToPath(import.meta.url));
  const ROOT = path.resolve(here, '..', '..', '..', '..', '..');
  const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), `walk-trust-${look}`);
  fs.mkdirSync(FRAMES, { recursive: true });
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
  const setup = run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', 'drop database if exists walk_trust', '-c', 'drop role if exists walk_trust', '-c', `create role walk_trust login password '${PW}'`, '-c', 'create database walk_trust owner walk_trust']);
  if (setup.status !== 0) die('could not make the throwaway role and database: ' + String(setup.stderr).slice(0, 200));
  const built = run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT });
  if (built.status !== 0) die('the server did not build: ' + String(built.stdout + built.stderr).slice(0, 600));
  const DATABASE_URL = `postgres://walk_trust:${PW}@127.0.0.1:5432/walk_trust`;
  const PORT = 3919, ORIGIN = `http://127.0.0.1:${PORT}`, INVITE = 'ci-check-invite', PASS = 'ci-check-pass-1';
  let server = null, serverLog = '';
  const startServer = async () => {
    const env = { ...process.env, DATABASE_URL, SESSION_SECRET: 'ci-check-only', PORT: String(PORT), INVITE_CODES: INVITE };
    delete env.NODE_ENV;
    server = spawn(process.execPath, [path.join(ROOT, 'apps', 'server', 'dist', 'index.js')], { env, cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
    server.stdout.on('data', (d) => { serverLog += d; });
    server.stderr.on('data', (d) => { serverLog += d; });
    for (let i = 0; i < 150; i += 1) { try { if ((await fetch(`${ORIGIN}/healthz`)).ok) return; } catch { /* not yet */ } await sleep(200); }
    die('the server did not answer: ' + serverLog.slice(-600));
  };
  await startServer();
  const db = new Client({ connectionString: DATABASE_URL });
  await db.connect();
  const rows = async (email, marker) => (await db.query('select e.id, e.text, e.deleted_at from journal_entries e join users u on u.id = e.user_id where u.email = $1 and (e.text like $2 or e.boxes::text like $2)', [email, `%${marker}%`])).rows;
  const holds = async (email, marker) => (await rows(email, marker)).length;

  const SIZES = [size];
  const onServer = async (email, marker, limit = 45000) => { const t0 = Date.now(); let n = 0; for (;;) { n = await holds(email, marker); if (n > 0 || Date.now() - t0 > limit) return { n, ms: Date.now() - t0 }; await sleep(1000); } };
  for (const [w, h] of SIZES) {
    const tag = `${look} ${w}`;
    let email = '';
    try {
      await withHarness(async (app) => {
        const ev = (js) => app.evalJs(js);
        const wait = (expr, what, timeout = 20000) => app.waitFor(expr, { label: what, timeout }).then(() => true, () => false);
        const reach = (sel, text) => `(() => { const all = [...document.querySelectorAll(${J(sel)})].filter((x) => x.getClientRects().length && (${text === undefined ? 'true' : `x.textContent.trim().toLowerCase() === ${J(String(text).toLowerCase())}`}));
          const e = all[0]; if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), s = getComputedStyle(e), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
          return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && t && (t === e || e.contains(t)) ? { x, y } : null; })()`;
        const clickAt = async (p) => { await app.mouseMove(p.x - 30, p.y - 20); await app.mouseMove(p.x, p.y); await sleep(350); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); };
        const pressOut = async (pause) => { await ev("(async () => { const e = [...document.querySelectorAll('.wz-set-account button')].find((x) => /^(sign|log) out$/i.test(x.textContent.trim())); if (!e) return false; e.setAttribute('data-walk-out', ''); return true; })()"); return press('[data-walk-out]', pause); };
        const wake = async (sel, text) => { if (await ev(`!!(${reach(sel, text)})`)) return; await app.mouseMove(w / 2, h / 2); await app.mouseMove(w / 2 + 90, h / 2 - 40); await sleep(700); };
        const press = async (sel, pause = 600) => { await wake(sel); if (!(await wait(`!!(${reach(sel)})`, sel, 9000))) { saw('cannot reach', sel); return false; } await clickAt(await ev(reach(sel))); await sleep(pause); return true; };
        const pressText = async (sel, text, pause = 700) => { await wake(sel, text); if (!(await wait(`!!(${reach(sel, text)})`, `${sel} ${text}`, 9000))) { saw('cannot reach', `${sel} "${text}"`); return false; } await clickAt(await ev(reach(sel, text))); await sleep(pause); return true; };
        const right = async (sel, fx = 0.5, fy = 0.5, pause = 600) => {
          const p = await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width * ${fx}), y: Math.round(r.top + r.height * ${fy}) }; })()`);
          if (!p) { saw('cannot reach', `right-click ${sel}`); return false; }
          await app.mouseMove(p.x - 30, p.y - 20); await app.mouseMove(p.x, p.y); await sleep(350);
          for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 });
          await sleep(pause); return true;
        };
        const menu = () => ev("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())");
        const pick = (word) => pressText('.wz-ctx .wz-ctx-item', word);
        const keyd = async (key, code, vk, modifiers = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await sleep(700); };
        const undo = () => keyd('z', 'KeyZ', 90, 2);
        const redo = () => keyd('Z', 'KeyZ', 90, 10);
        const esc = () => keyd('Escape', 'Escape', 27);
        const enter = () => keyd('Enter', 'Enter', 13);
        const snap = async (n) => { try { fs.writeFileSync(path.join(FRAMES, `${w}-${n}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch (e) { saw('no picture', n); } };
        const words = () => ev("document.querySelector('.forward-only-editor')?.innerText ?? null");
        const dialog = () => ev("(() => { const d = document.querySelector('.wz-delete-dialog'); return d ? d.innerText.replace(/\\s+/g, ' ').trim() : null; })()");
        const toasts = () => ev("[...document.querySelectorAll('[role=\"status\"], .action-toast, .wz-toast')].map((e) => e.innerText.trim()).filter(Boolean).join(' | ')");
        const confirmGo = async () => { if (await ev("!!document.querySelector('.wz-delete-go')")) { await press('.wz-delete-go', 1000); return true; } return false; };
        const me = () => ev("fetch('/auth/me', { credentials: 'include' }).then((r) => r.status).catch(() => -1)");
        const offline = (on) => app.cdp('Network.emulateNetworkConditions', { offline: on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        const step = async (name, body) => { say(`\n--- ${tag}: ${name}`); try { await body(); } catch (e) { saw('STEP BROKE ' + name, String((e && e.message) || e).slice(0, 300)); await snap(`broke-${name.replace(/\W+/g, '-')}`); } };
        const endOfPage = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return false; e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
        const toDraft = async () => { if (await ev("!!document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')")) await press('.reorg-top .desk-mode-tab[data-mode-key="draft"]', 1500); };
        const frontTab = async (id) => {
          if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 900);
          if (await ev(`document.querySelector('#wz-sliver-tab-${id}')?.getAttribute('aria-selected') !== 'true'`)) await press(`#wz-sliver-tab-${id}`, 900);
        };

        await app.cdp('Network.enable', {});
        await app.emulateDpr(1, w, h);
        await app.goto('/');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); true");
        await app.reload();
        await wait("!document.querySelector('.wz-splash')", 'splash', 30000); await sleep(900);

        // a new visitor: she is asked for 100 words first, then picks a look, then makes her account
        await step('an empty account', async () => {
          await snap('00-front-door');
          await press('.wz-arrival-write', 2500);
          await wait("!!document.querySelector('.wz-intake .forward-only-editor')", 'the first-time Page', 20000);
          await ev("document.querySelector('.wz-intake .forward-only-editor')?.focus(); null");
          await app.type('MARKONE the ferry was late again and she counted the coins twice ');
          await app.type(Array.from({ length: 95 }, (_, i) => 'word' + (i + 1)).join(' ') + ' ');
          await sleep(1500);
          await snap('01a-a-hundred-words');
          await press('.wz-intake-pick', 1500);
          await snap('01b-tiles');
          await press('.wz-tile[data-tile="plateau"]', 2000);
          await snap('01c-account');
          email = `walk-${look}-${w}-${Date.now()}@example.test`;
          saw('the account form says', await ev("(document.querySelector('.wz-popout')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 300)"));
          await press('.wz-popout input[type="text"]', 100); await app.type('Unlucky');
          await press('.wz-popout input[type="email"]', 100); await app.type(email);
          await press('.wz-popout input[type="password"]', 100); await app.type(PASS);
          if (await ev("document.querySelectorAll('.wz-popout .wz-fieldcol input').length > 3")) { await press('.wz-popout .wz-fieldcol input:nth-child(4)', 100); await app.type(INVITE); }
          await press('.wz-adult-box', 100);
          await press('.wz-popout button[type="submit"]', 4000);
          saw('signed in', await me());
          await snap('01-new-account');
          saw('after making the account', { hash: await ev('location.hash'), says: await ev("(document.querySelector('.wz-popout') || document.querySelector('.wz-intake-shelfnote') || document.body).innerText.replace(/\\s+/g, ' ').slice(0, 300)") });
          await ev(`window.wrizoTheme && window.wrizoTheme.set(${J(theme)}); null`); await sleep(1500);
        });

        await step('the first words, and Undo', async () => {
          if (await ev("!!document.querySelector('.wz-arrival-write')")) await press('.wz-arrival-write', 2000);
          await wait("!!document.querySelector('.forward-only-editor')", 'a Page', 15000); await sleep(900);
          await snap('02-first-page');
          saw('her first Page holds the hundred words', ((await words()) || '').slice(0, 80));
          await endOfPage(); await enter(); await app.type('She counted the coins twice.'); await sleep(900);
          const before = await words();
          await undo(); const u = await words(); await redo(); const r = await words();
          saw('Undo in Free Write', { before, afterCtrlZ: u, afterRedo: r, toast: await toasts() });
          await toDraft();
          await endOfPage(); await app.type(' Then the lights went out.'); await sleep(900);
          const d0 = await words(); await undo(); const d1 = await words(); await undo(); const d2 = await words(); await redo(); const d3 = await words();
          saw('Undo in Draft', { d0, afterOne: d1, afterTwo: d2, afterRedo: d3 });
          await snap('03-after-undo');
          await endOfPage(); await sleep(4000);
          ok(`[${tag}] the first words are on the server`, (await holds(email, 'MARKONE')) > 0, await toasts());
        });

        await step('a second Section, trashed and taken back', async () => {
          await frontTab('parts');
          await press('[data-parts-new]', 1500);
          await endOfPage(); await app.type('MARKTWO the second chapter, on the water.'); await sleep(1500);
          await frontTab('parts');
          await snap('04-two-sections');
          const ids = () => ev("[...document.querySelectorAll('.wz-sliver [data-part-row]')].map((e) => e.getAttribute('data-part-row'))");
          const two = (await ids()).at(-1);
          await right(`[data-part-row="${two}"]`); saw('a Section\'s menu', await menu());
          await pick('Trash'); saw('asks', await dialog()); await confirmGo(); await sleep(1500);
          await snap('05-section-trashed');
          saw('after Trash', { rows: await ids(), line: await toasts(), page: (await words())?.slice(0, 60) });
          if (await ev("!!document.querySelector('[data-trash-undo]')")) { await press('[data-trash-undo]', 1500); } else saw('no Undo line', 'after trashing a Section');
          saw('after Undo', { rows: await ids(), server: await onServer(email, 'MARKTWO') });
          await frontTab('parts');
          const again = (await ids()).at(-1);
          await right(`[data-part-row="${again}"]`); await pick('Trash'); await confirmGo(); await sleep(1500);
          await undo();
          saw('Ctrl+Z after trashing a Section', { rows: await ids(), line: await toasts(), dialog: await dialog() });
          await snap('06-ctrl-z-section');
          await frontTab('parts');
          const r2 = await ids();
          if (r2.length > 1) {
            await right(`[data-part-row="${r2.at(-1)}"]`); await pick('Move Up'); await sleep(900);
            const moved = await ids(); await undo(); const back = await ids();
            saw('Move up, then Ctrl+Z', { before: r2, moved, afterUndo: back, line: await toasts() });
          }
          await esc();
        });

        await step('a Board: a Card, its Trash, Ctrl+Z', async () => {
          if (!(await pressText('.reorg-top button', 'Boards →', 2500))) await pressText('.reorg-top button', 'BOARDS→', 2500);
          await wait("!!document.querySelector('.board-canvas')", 'a Board', 15000); await sleep(1500);
          await snap('07-board');
          if (await ev("[...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Write This')")) { saw('the Board opened a Card by itself', await ev('location.hash')); await esc(); await sleep(900); if (await ev("[...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Write This')")) await pressText('button', '\u00d7', 900); }
          await right('.board-canvas', 0.6, 0.6); saw('the Board\'s menu', await menu());
          await pick('New Card'); await sleep(1200);
          await app.type('MARKCARD the harbor master'); await sleep(900); await esc(); await sleep(1500);
          const cards = () => ev("(window.wrizoBoard ? window.wrizoBoard() : []).filter((b) => b.kind === 'text' && !b.deletedAt).length");
          const n0 = await cards();
          const sel = await ev("(() => { const e = [...document.querySelectorAll('.board-box')].find((x) => x.textContent.includes('MARKCARD')); if (!e) return null; e.setAttribute('data-walk-card', ''); return '[data-walk-card]'; })()");
          if (sel) { await right(sel); saw('a Card\'s menu', await menu()); await pick('Trash'); saw('asks', await dialog()); await confirmGo(); await sleep(1200); } else saw('no Card found', 'MARKCARD');
          const n1 = await cards(); await undo(); const n2 = await cards();
          saw('Card: Trash then Ctrl+Z', { n0, n1, n2, line: await toasts() });
          await snap('08-card-undone');
        });

        await step('the whole Page to the Trash, and back', async () => {
          await pressText('.reorg-top button', '← Page', 900).catch(() => {});
          if (!(await ev("!!document.querySelector('.forward-only-editor')"))) { await ev("history.back(); null"); await sleep(1500); }
          saw('where', await ev('location.hash'));
          if (!(await ev("!!document.querySelector('[data-onelist]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 1500);
          await snap('09-pages-list');
          const id = await ev("(location.hash.match(/#\\/page\\/([^?]+)/) || [])[1] || null");
          let opened = false;
          if (id && (await ev(`!!document.querySelector('[data-onelist] [data-row-more="${id}"]')`))) opened = await press(`[data-onelist] li:not([data-deep]) > [data-row-more="${id}"]`, 700);
          else opened = await press('[data-onelist] [data-row-more]', 700);
          if (opened) { saw('a Page\'s row menu', await menu()); await pick('Trash'); saw('asks', await dialog()); await confirmGo(); await sleep(2000); }
          await snap('10-page-trashed');
          saw('after the Page went', { hash: await ev('location.hash'), line: await toasts(), server: (await rows(email, 'MARKONE')).map((r) => !!r.deleted_at) });
          await undo(); await sleep(1000);
          saw('Ctrl+Z after trashing the Page', { hash: await ev('location.hash'), server: (await rows(email, 'MARKONE')).map((r) => !!r.deleted_at) });
          if (!(await ev("!!document.querySelector('[data-reorg-rail]')"))) { await ev("location.hash = '#/journal'; null"); await sleep(2000); }
          await press('[data-reorg-rail] [data-category="trash"]', 1800);
          await snap('11-trash');
          saw('the Trash shows', await ev("(document.querySelector('.board-canvas')?.innerText || document.querySelector('[data-onelist], .wz-cascade-panel')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 300)"));
          const card = await ev("(() => { const e = [...document.querySelectorAll('.board-box')].find((x) => /MARKONE|ferry/.test(x.textContent)); if (!e) return null; e.setAttribute('data-walk-trash', ''); return '[data-walk-trash]'; })()");
          if (card) { await right(card); saw('a trashed Page\'s menu', await menu()); await pick('Restore'); await sleep(2500); } else saw('not in Trash', 'no card with the first words');
          saw('after Restore', { server: (await rows(email, 'MARKONE')).map((r) => !!r.deleted_at), hash: await ev('location.hash') });
          await snap('12-restored');
          if (await ev("!!document.querySelector('.board-canvas')")) {
            await right('.board-canvas', 0.8, 0.85); saw('the Trash\'s own menu', await menu());
            if (await pick('Empty Trash')) { saw('asks', await dialog()); await snap('13-empty-asks'); await esc(); }
          }
        });

        await step('two windows on one Page', async () => {
          await ev("location.hash = '#/journal'; null"); await sleep(1500);
          { saw('set up', 'a fresh Page, made by the app, for the two windows'); const nid = await ev("window.wrizoCreateJournalPage({ text: 'MARKTWIN one Page, two windows.', origin: 'loose', source: 'page' }).id"); await ev(`location.hash = '#/page/${nid}'; null`); await sleep(2500); }
          await wait("!!document.querySelector('.forward-only-editor')", 'the Page', 15000); await toDraft(); await sleep(900);
          const hash = await ev('location.hash');
          const opened = (await app.cdp('Runtime.evaluate', { expression: `(window.__other = window.open(location.origin + '/' + ${J(hash)}, 'other', 'width=1200,height=760')) !== null`, userGesture: true, returnByValue: true })).result.value === true;
          if (!opened) { saw('no second window', ''); return; }
          await wait("!!window.__other && !!window.__other.document.querySelector('.forward-only-editor')", 'the second window', 30000); await sleep(4000);
          const bWords = () => ev("window.__other?.document.querySelector('.forward-only-editor')?.innerText ?? null");
          const bSay = () => ev("[...(window.__other?.document.querySelectorAll('[data-same-page-elsewhere], [role=\"status\"]') ?? [])].map((e) => e.innerText.trim()).filter(Boolean).join(' | ')");
          const bType = (t) => ev(`(() => { const d = window.__other.document, e = d.querySelector('.forward-only-editor'); if (!e) return false; window.__other.focus(); e.focus(); const r = d.createRange(); r.selectNodeContents(e); r.collapse(false); const s = window.__other.getSelection(); s.removeAllRanges(); s.addRange(r); return d.execCommand('insertText', false, ${J(t)}); })()`);
          saw('window two says', await bSay()); saw('window one says', await toasts());
          await ev('window.focus(); null'); await endOfPage(); await app.type(' AAAONE from the first window.'); await sleep(3500);
          saw('two, after one wrote', { one: await words(), two: await bWords() });
          await bType(' BBBTWO from the second window.'); await sleep(3500);
          await ev('window.focus(); null'); await endOfPage(); await app.type(' CCCTHREE from the first again.'); await sleep(6000);
          await snap('14-two-windows');
          const texts = { one: await words(), two: await bWords(), says1: await toasts(), says2: await bSay() };
          const server = {};
          for (const m of ['AAAONE', 'BBBTWO', 'CCCTHREE']) { const r = await onServer(email, m); server[m] = r.n; saw(`server holds ${m} after ms`, r.ms); }
          saw('after both wrote', { ...texts, server });
          ok(`[${tag}] two windows on one Page: nothing either wrote is lost (on the server, or kept as a second copy)`, server.AAAONE > 0 && server.BBBTWO > 0 && server.CCCTHREE > 0, server);
          // she types in both within the same moment
          await ev('window.focus(); null'); await endOfPage(); await app.type(' DDDFOUR'); await bType(' EEEFIVE'); await sleep(7000);
          const s2 = {}; for (const m of ['DDDFOUR', 'EEEFIVE']) { const r = await onServer(email, m); s2[m] = r.n; saw(`server holds ${m} after ms`, r.ms); }
          saw('typed in both at once', { server: s2, one: await words(), two: await bWords(), says1: await toasts(), says2: await bSay() });
          await snap('15-both-at-once');
          ok(`[${tag}] two windows typed at once: nothing is lost`, s2.DDDFOUR > 0 && s2.EEEFIVE > 0, s2);
          await ev('window.__other.close(); null'); await sleep(2500);
          await ev("location.hash = '#/journal'; null"); await sleep(1500); await ev(`location.hash = ${J(hash)}; null`); await sleep(2000);
          saw('the first window, after she comes back', await words());
          await snap('16-after-close');
        });

        await step('a dead network', async () => {
          await wait("!!document.querySelector('.forward-only-editor')", 'the Page', 15000);
          await offline(true);
          await ev("window.dispatchEvent(new Event('offline')); null");
          await endOfPage(); await app.type(' OFFSIX written on the train.'); await sleep(5000);
          await snap('17-offline');
          saw('offline, the app says', await ev("[...document.querySelectorAll('.wz-save-word, [data-save-word], .chrome-top [role=\"status\"], [role=\"status\"]')].map((e) => e.innerText.trim()).filter(Boolean).join(' | ')"));
          await ev("location.hash = '#/journal'; null"); await sleep(1800); await snap('18-offline-notes');
          await press('[data-reorg-rail] [data-category="trash"]', 1500); await snap('19-offline-trash');
          await ev('history.back(); null'); await sleep(800); await ev('history.back(); null'); await sleep(1500);
          await offline(false); await ev("window.dispatchEvent(new Event('online')); null"); await sleep(8000);
          ok(`[${tag}] words written with no network reach the server when it is back`, (await holds(email, 'OFFSIX')) > 0, await toasts());
          await snap('20-back-online');
        });

        const openSettings = async () => { if (!(await ev("!!document.querySelector('[data-account-fold]')"))) await press('[data-reorg-rail] [data-category="settings"]', 1000); if (await ev("document.querySelector('[data-account-fold]')?.getAttribute('aria-expanded') !== 'true'")) await press('[data-account-fold]', 800); };

        const signBackIn = async () => {
          if ((await me()) === 200) return;
          await ev("location.hash = '#/'; null"); await sleep(1500);
          if (!(await ev("!!document.querySelector('.wz-popout[data-popout=signin]')"))) await press('.wz-arrival-signin');
          const S = '.wz-popout[data-popout="signin"]';
          await press(`${S} input[name="email"]`, 100); await app.type(email);
          await press(`${S} input[name="password"]`, 100); await app.type(PASS);
          await press(`${S} button[type="submit"]`, 6000);
        };

        await step('signing out with a dead network', async () => {
          if (!(await ev("!!document.querySelector('.forward-only-editor')"))) { const id = await ev("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => !e.deletedAt && /MARKONE/.test(e.text || '')) || {}).id || null"); if (id) { await ev(`location.hash = '#/page/${id}'; null`); await sleep(2000); } }
          await toDraft(); await offline(true); await ev("window.dispatchEvent(new Event('offline')); null");
          await endOfPage(); await app.type(' SEVENOFF last words, no network.'); await sleep(600);
          await openSettings(); await snap('21-settings-offline');
          await pressOut(4000);
          await snap('22-signout-offline');
          saw('the question it asks', await ev("[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Stay signed in')?.parentElement.innerText.replace(/\\s+/g, ' ') ?? null"));
          saw('Sign Out with no network', { hash: await ev('location.hash'), says: await ev("(document.querySelector('.wz-set-account') || document.querySelector('.wz-arrival') || document.body).innerText.replace(/\\s+/g, ' ').slice(0, 400)"), dialog: await dialog(), words: await ev("(localStorage.getItem('writer-studio-journal-entries') || '').includes('SEVENOFF')") });
          await offline(false); await ev("window.dispatchEvent(new Event('online')); null"); await sleep(25000);
          saw('the question, with the network back 25 s', await ev("[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Stay signed in')?.parentElement.innerText.replace(/\\s+/g, ' ') ?? null"));
          await snap('22b-question-after-network');
          if (await ev("[...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Stay signed in')")) await pressText('button', 'Stay signed in', 900);
          ok(`[${tag}] the words written before a sign-out with no network are not lost`, (await holds(email, 'SEVENOFF')) > 0 || (await ev("(localStorage.getItem('writer-studio-journal-entries') || '').includes('SEVENOFF')")), await me());
        });

        await step('signing out in the middle of a line', async () => {
          // SUCCESSOR (Fable, Dec 25, 4:36 pm: the question goes when everything is saved, and she is signed out, as she pressed): the step before this one may leave her signed out, so she signs in first. The old line verbatim:
          //> if ((await me()) !== 200) { saw('already out', 'signing in again'); }
          if ((await me()) !== 200) { saw('already out', 'signing in again'); await signBackIn(); }
          if (!(await ev("!!document.querySelector('.forward-only-editor')"))) { const id = await ev("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => !e.deletedAt && /MARKONE/.test(e.text || '')) || {}).id || null"); if (id) { await ev(`location.hash = '#/page/${id}'; null`); await sleep(2000); } }
          await toDraft(); await openSettings();
          await endOfPage(); await app.type(' EIGHTNOW half a sentence and');
          const held = () => ev("(() => { const id = (location.hash.match(/#\\/page\\/([^?]+)/) || [])[1] || null; const rows = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const row = rows.find((e) => e.id === id); return { route: location.hash, onPage: (document.querySelector('.forward-only-editor')?.innerText || '').includes('EIGHTNOW'), here: rows.some((e) => (e.text || '').includes('EIGHTNOW')), row: row ? { trashed: !!row.deletedAt, words: (row.text || '').length } : null, focus: document.activeElement ? document.activeElement.className.toString().slice(0, 60) : null }; })()");
          saw('the half sentence, typed', await held());
          await sleep(2600); saw('the half sentence, 2.6 s later', await held());
          await endOfPage(); await app.type(' NINENOW and more');
          await pressOut(300);
          await snap('23-signing-out');
          await sleep(6000);
          await snap('24-after-sign-out');
          saw('Sign Out mid-line', { me: await me(), hash: await ev('location.hash'), says: await ev("(document.querySelector('.wz-arrival') || document.querySelector('.wz-set-account') || document.body).innerText.replace(/\\s+/g, ' ').slice(0, 300)") });
          saw('the last words', { nine: (await onServer(email, 'NINENOW', 30000)).n });
          ok(`[${tag}] the half sentence reached the server before she was signed out`, (await onServer(email, 'EIGHTNOW', 30000)).n > 0, await me());
        });


        await step('signing in again', async () => {
          if ((await me()) === 200) { saw('still in', 'nothing to sign in'); return; }
          await ev("location.hash = '#/'; null"); await sleep(1500);
          if (!(await ev("!!document.querySelector('.wz-popout[data-popout=signin]')"))) await press('.wz-arrival-signin');
          const S = '.wz-popout[data-popout="signin"]';
          await press(`${S} input[name="email"]`, 100); await app.type(email);
          await press(`${S} input[name="password"]`, 100); await app.type(PASS);
          await press(`${S} button[type="submit"]`, 4000);
          await snap('25-signed-in-again');
          saw('after signing in again', { me: await me(), hash: await ev('location.hash'), asked: await ev("(document.querySelector('[data-kept-words]')?.innerText || '').replace(/\\s+/g, ' ')"), words: await ev("['MARKONE','AAAONE','OFFSIX','EIGHTNOW'].filter((m) => (localStorage.getItem('writer-studio-journal-entries') || '').includes(m))") });
        });
        await step('three hundred Pages, and out at once', async () => {
          await signBackIn();
          await wait("typeof window.wrizoCreateJournalPage === 'function'", 'the app', 20000);
          const made = await ev("(() => { const t0 = performance.now(); for (let i = 1; i <= 300; i += 1) window.wrizoCreateJournalPage({ text: 'MANY' + String(i).padStart(3, '0') + ' a page of the flood', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); return Math.round(performance.now() - t0); })()");
          saw('made 300 Pages in ms', made);
          await ev("location.hash = '#/journal'; null"); await sleep(600);
          await openSettings();
          await pressOut(500);
          await snap('26-out-with-300-going-up');
          await sleep(12000);
          await snap('27-after');
          const up = (await db.query("select count(*)::int as n from journal_entries e join users u on u.id = e.user_id where u.email = $1 and e.text like 'MANY%'", [email])).rows[0].n;
          saw('after Log Out with 300 going up', { me: await me(), onServer: up, says: await ev("(document.querySelector('.wz-arrival') || document.querySelector('.wz-set-account') || document.body).innerText.replace(/\\s+/g, ' ').slice(0, 300)") });
          await signBackIn(); await sleep(8000);
          const up2 = (await db.query("select count(*)::int as n from journal_entries e join users u on u.id = e.user_id where u.email = $1 and e.text like 'MANY%'", [email])).rows[0].n;
          saw('after signing in again', { onServer: up2 });
          ok(`[${tag}] all three hundred Pages are on the server or still hers after a sign-out in the middle of sending them`, up2 === 300, { atSignOut: up, later: up2 });
          const t = async (label, open, ready) => { const t0 = Date.now(); await open(); await wait(ready, label, 30000); saw(label + ' ms', Date.now() - t0); };
          await ev("location.hash = '#/journal'; null"); await sleep(1500);
          await t('the Trash list with 300', () => press('[data-reorg-rail] [data-category="trash"]', 0), "!!document.querySelector('[data-onelist], .wz-cascade-panel')");
          await t('the Shelf list with 300', () => press('[data-reorg-rail] [data-category="reorg-unfiled"]', 0), "!!document.querySelector('[data-onelist], .wz-cascade-panel')");
          await sleep(1500); await snap('28-the-list-with-300');
        });
      }, { targetUrl: ORIGIN, room: 'night' });
    } catch (e) {
      say('HARNESS ERROR ' + ((e && e.stack) || e));
      ok(`[${tag}] the walk ran`, false, String((e && e.message) || e).slice(0, 300));
    }
  }
  await db.end().catch(() => {});
  if (server) server.kill('SIGKILL');
  const bad = checks.filter((c) => !c.pass).length;
  say(bad || !checks.length ? `\n${NAME}: FAIL - ${bad}/${checks.length} failed` : `\n${NAME}: PASS (${checks.length} checks)`);
  process.exit(bad || !checks.length ? 1 : 0);
}
