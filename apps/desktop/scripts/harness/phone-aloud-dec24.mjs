// READ ALOUD ON THE PHONE (MOBILE-B; next-wave-3-brief-dec24.md, part 7: "the same voices rule (only those that speak on the device itself), a play mark at the head of a Section, the sentence lit"). On TRUST's
// Read Aloud: its voices rule and what it says. 390 x 844, the built phone at /m/ against a stand-in account and stand-in voices. Nothing is written.
//   A1  a press reads from the top with a device voice, the sentence lit
//   A2  what shows is read
//   A3  pause, go on, forward, close
//   A4  leaving the Section stops it
//   A5  a screenplay, read by its parts
//   A6  no voice on the device: nothing is said, and it says so
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-aloud-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-aloud-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const DIST = path.join(DESKTOP, 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { roll, hold } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const lands = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1200)}]` : ''}`); };
const WANT = 6;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// ---- the stand-in account ----
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const AT = '2026-12-01T12:00:00.000Z';
const PIC = 'phonepic0001';
const PNG = Buffer.alloc(0);
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, y, extra) => ({ id, kind: 'text', x: 0.3, y, w: 0.2, h: 0.08, z: 1, text, ...extra });
const board = (id, text, boxes) => ({ id, text, projectId: 'pj-salt', pageType: 'board', source: 'page', origin: 'project', boxes, createdAt: AT, updatedAt: AT });
const page = (id, text, order, pageSettings) => ({ id, text, projectId: 'pj-salt', origin: 'project', source: 'page', orderIndex: order, createdAt: AT, updatedAt: AT, pageSettings });
const builds = (kind, boardId, more = {}) => ({ kind, board: { id: boardId, at: AT }, ...more });
// the voices stand-in is TRUST's (read-aloud-dec24-live.mjs): one voice that sends words away (the browser's default) and three that live on the device
const FAKE = `(() => {
  const voice = (voiceURI, name, localService, def = false) => ({ voiceURI, name, lang: 'en-US', localService, default: def });
  const AWAY = voice('away', 'Cloud Voice', false, true);
  const list = () => (localStorage.getItem('__voices') === 'away' ? [AWAY] : [AWAY, voice('one', 'Here One', true), voice('two', 'Here Two', true), voice('three', 'Here Three', true)]);
  window.__said = [];
  let now = null;
  const synth = { paused: false, speaking: false, getVoices: list, addEventListener() {}, removeEventListener() {},
    speak(u) { window.__said.push({ text: u.text, voice: u.voice ? u.voice.voiceURI : null, rate: u.rate, pitch: u.pitch }); now = u; this.speaking = true;
      if (window.__auto) setTimeout(() => { if (now === u && !this.paused) { now = null; this.speaking = false; u.onend && u.onend({}); } }, window.__auto); },
    cancel() { now = null; this.speaking = false; }, pause() { this.paused = true; }, resume() { this.paused = false; } };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => synth });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
})();`;
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, createdAt: AT, updatedAt: AT });
put('journalEntries', page('s-one', '# The Ninth Berth\nThe berth had taken water. Dr. Hale said **nothing** about it.[^1]\nMaren waited on the quay. The tide was low.\n[^1]: a note', 0, { name: 'Chapter One' }));
const el = (id, t, text) => ({ id, t, text });
put('journalEntries', { ...page('s-play', 'INT. NET LOFT - NIGHT\nRope everywhere.\nMAREN\n(low)\nNot tonight.', 1, { name: 'The Loft' }), pageType: 'script', script: { v: 1, scenes: [{ id: 's1', heading: el('s1', 'scene', 'INT. NET LOFT - NIGHT'), body: [el('a', 'action', 'Rope everywhere.'), el('c1', 'character', 'MAREN'), el('p1', 'paren', '(low)'), el('d1', 'dialogue', 'Not tonight.')] }] } });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = '';
    for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const since = JSON.parse(body || '{}').lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    if (p === `/api/file/${PIC}`) { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(PNG); }
    if (p === '/api/rail') return send(res, 200, { rail: null });
    if (p === '/api/prefs') return send(res, 200, { prefs: null });
    if (p.startsWith('/api/')) return send(res, 404, { error: 'not found' });
    let file = path.join(DIST, p);
    if (!file.startsWith(DIST)) { res.writeHead(404); return res.end(); }
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file)) file = path.join(DIST, 'index.html');
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(await readFile(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` })));
}
const { server, url } = await serve();

try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
    const goto = async (hash, waitFor) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(400); if (waitFor) await until(waitFor, 8000); await sleep(1200); };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-aloud-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('s-play')", 30000);

    const said = () => js('window.__said.map((x) => x.text)');
    const voices = () => js('[...new Set(window.__said.map((x) => x.voice))]');
    const lit = () => js("(() => { const h = CSS.highlights.get('wz-read') || CSS.highlights.get('wz-read-pale'); return h ? [...h].map((r) => r.toString()).join('') : null; })()");
    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    await goto('#/doc/s-one/read', "document.querySelector('[data-mc-aloud]')");
    await press('[data-mc-aloud]', 800);
    await frame('reading');
    const first = await said(), light = await lit();
    ok('A1 a press reads from the top with a voice on the device, the sentence lit', JSON.stringify(first) === JSON.stringify(['The Ninth Berth']) && light === 'The Ninth Berth' && JSON.stringify(await voices()) === JSON.stringify(['one']), { first, light, voices: await voices() });
    await press('[data-mc-read="forward"]'); await press('[data-mc-read="forward"]');   // two on from the heading (Fable, Dec 24: it pressed once too often)
    const third = (await said()).at(-1), lit3 = await lit();
    ok('A2 what shows is read: no star, no note number, "Dr." whole', third === 'Dr. Hale said nothing about it.' && (lit3 || '').replace(/\s+/g, ' ').startsWith('Dr. Hale said nothing about it.'), { third, lit3 });
    await press('[data-mc-read="pause"]'); const count = (await said()).length; await press('[data-mc-read="forward"]'); const held = (await said()).length;
    await press('[data-mc-read="pause"]'); const again = (await said()).at(-1), moved = (await said()).length > held;
    await press('[data-mc-read="close"]');
    const gone = await js("!document.querySelector('[data-mc-read]') && !speechSynthesis.speaking"), dark = await lit();
    ok('A3 pause holds, go on reads; close stops and the light goes out', held === count && moved && again === 'Maren waited on the quay.' && gone && dark === null, { count, held, again, gone, dark });
    await js('window.__said = []; null');
    await press('[data-mc-aloud]', 800);
    await goto('#/doc/s-play/read', "document.querySelector('.mc-script')");
    const left = await js('!speechSynthesis.speaking');
    ok('A4 leaving the Section stops it', left, { left });
    await js('window.__said = []; window.__auto = 40; null');
    await press('[data-mc-aloud]', 1800);
    const play = await said(), cast = await js('window.__said.map((x) => [x.text, x.voice, x.pitch])');
    ok('A5 a screenplay: headings and action by the narrator, the speech by another voice, no name or parenthesis said', JSON.stringify(play) === JSON.stringify(['INT. NET LOFT - NIGHT', 'Rope everywhere.', 'Not tonight.']) && cast[0][1] === 'one' && cast[2][1] !== 'one' && cast[2][1] !== 'away', { cast });
    await js("localStorage.setItem('__voices', 'away'); null");
    await app.cdp('Page.navigate', { url: url + '/m/?again#/doc/s-one/read' }); await sleep(1500);
    await until("document.querySelector('[data-mc-aloud]')", 30000);
    await press('[data-mc-aloud]', 700);
    const none = await js("({ said: window.__said.length, off: document.querySelector('[data-mc-aloud]')?.getAttribute('aria-disabled'), words: document.querySelector('[data-mc-aloud-none]')?.textContent ?? '' })");
    ok('A6 with no voice on the device nothing is said, and it says so', none.said === 0 && none.off === 'true' && none.words.length > 10, { none });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-ALOUD VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
