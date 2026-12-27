// A DAY ON THE NEW PHONE (MOBILE-B; Fable, Dec 27, 4:41 am, item 4: open, write a note with no signal, draw, photo, close, open again, find the note at the desk; open a Page, read, edit one line,
// listen; show a Board). Walked at 390 and 360 wide, by night and by day, every step by a press or a key, and each walk's frames laid on one sheet (walk-sheet.png).
// Run:  node apps/desktop/scripts/harness/phone-walk-day-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import zlib from 'node:zlib';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-walk-day');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WALKS = [[390, 'dark'], [390, 'light'], [360, 'dark'], [360, 'light']];
const WANT = WALKS.length * 4;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { off: false, tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), files: new Map() };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const rows = () => [...A.rows.journalEntries.values()].map((v) => v.row);
const at = (day) => `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`;
const seed = () => {
  for (const c of COLLECTIONS) A.rows[c].clear();
  A.files.clear();
  const row = (id, day, more) => ({ id, text: '', projectId: null, source: 'page', origin: 'loose', createdAt: at(day), updatedAt: at(day), ...more });
  put('drawers', { id: 'd-ferry', name: 'The Ferry Letters', order: 0, createdAt: at(1), updatedAt: at(1) });
  put('projects', { id: 'pj', title: 'The Second Count', type: 'creative', drawerId: 'd-ferry', storyPlanId: null, createdAt: at(1), updatedAt: at(1) });
  put('journalEntries', row('p-one', 20, { projectId: 'pj', text: 'She had her mother’s hands. Hesper Oake had said so, once, as a complaint.\n\nThe bell rang, and nobody on the ferry looked up. Twelve, he said. Then he said it again, the way a man says a number he has been paid to forget.' }));
  put('journalEntries', row('b-people', 19, { pageType: 'board', projectId: 'pj', text: 'People', boxes: [['c1', 0.05, 0.05, 'Maren Oake\nCounts every bell twice.'], ['c2', 0.52, 0.05, 'Dob\nOwes Maren money.'], ['c3', 0.05, 0.4, 'Hesper Oake\nKept the harbor before Maren.'], ['c4', 0.52, 0.4, 'The Boy\nNo name given.']].map(([id, x, y, text], i) => ({ id, kind: 'text', x, y, w: 0.43, h: 0.3, z: i + 1, text })) }));
  put('journalEntries', row('np-notes', 2, { pageType: 'board', text: 'Notes', origin: 'system', boxes: [{ id: 'np-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes' }] }));
};
// a small picture to take: a dusk sea, drawn here so no file is needed
function png(w, h) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = y * (w * 3 + 1) + 1 + x * 3, sea = y > h * 0.55; raw[i] = sea ? 30 : 210 - y / 3; raw[i + 1] = sea ? 60 + ((x + y * 3) % 40) : 140 - y / 3; raw[i + 2] = sea ? 90 : 110; }
  const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const v of b) c = table[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body)); return Buffer.concat([len, body, sum]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks);
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (A.off && p.startsWith('/api/')) return send(res, 500, {});
    if (p === '/api/sync') {
      const msg = JSON.parse(body.toString() || '{}');
      for (const c of COLLECTIONS) for (const r of msg.push?.[c] ?? []) put(c, r);
      const since = msg.lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: rows().some((r) => r.id === id || (r.boxes || []).some((x) => x.id === id)) }); }
    if (p.startsWith('/api/file/')) {
      const id = p.slice('/api/file/'.length);
      if (req.method === 'PUT') { A.files.set(id, body); return send(res, 201, { id }); }
      const have = A.files.get(id);
      if (!have) return send(res, 404, {});
      res.writeHead(200, { 'content-type': 'image/jpeg' }); return res.end(have);
    }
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
  mkdirSync(FRAMES, { recursive: true });
  const shot9 = path.join(FRAMES, 'sea.png');
  writeFileSync(shot9, png(640, 480));
  const sheet = [];
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(150); } return false; };
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (window.speechSynthesis) { const v = { name: 'Test', lang: 'en-US', localService: true, default: true, voiceURI: 'test' }; window.speechSynthesis.getVoices = () => [v]; window.speechSynthesis.speak = () => {}; window.speechSynthesis.cancel = () => {}; window.speechSynthesis.resume = () => {}; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; }" });
    const size = (width, height, mobile) => app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    const go = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(1000); };
    const centre = (sel) => js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    const press = async (sel, wait = 800) => { const c = await centre(sel); if (!c) return false; await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c[0], y: c[1], id: 1 }] }); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(wait); return true; };
    const local = (expr) => js(`(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return ${expr}; })()`);
    for (const [width, scheme] of WALKS) {
      const name = `${width}-${scheme === 'dark' ? 'night' : 'day'}`, strip = [];
      const frame = async (label) => { const data = (await app.cdp('Page.captureScreenshot', { format: 'png' })).data; strip.push({ label, data }); writeFileSync(path.join(FRAMES, `${name}-${strip.length}-${label}.png`), Buffer.from(data, 'base64')); };
      seed(); A.off = false;
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      await size(width, 844, true);
      await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
      await go('/'); await js('localStorage.clear(); sessionStorage.clear(); null');
      await go('/m/'); await until("document.querySelector('[data-note-text]')"); await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('p-one')"); await sleep(1500);
      await frame('open');
      // the signal goes: she writes, draws and takes a picture
      A.off = true;
      await js("document.querySelector('[data-note-text]').focus(); null");
      await app.typeKeys('Eleven aboard, he says. I count twelve.'); await sleep(900);
      await frame('written');
      await press('[data-row4] [data-row-draw]');
      const box = await js("(() => { const t = document.querySelector('[data-note-text]').getBoundingClientRect(); return [t.left + 30, t.top + 80]; })()");
      await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box[0], y: box[1], id: 2 }] });
      for (let i = 1; i <= 20; i += 1) await app.cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box[0] + i * 10, y: box[1] + Math.sin(i / 2) * 14, id: 2 }] });
      await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900);
      await frame('drawn');
      await press('[data-draw-stop]');
      const input = await app.cdp('Runtime.evaluate', { expression: "document.querySelector('[data-row-input]')" });
      await app.cdp('DOM.setFileInputFiles', { files: [shot9], objectId: input.result.objectId });
      await until("document.querySelector('[data-note-photo]')", 15000); await sleep(1500);
      await frame('photo');
      // she closes and opens again, still with no signal
      await go('/m/'); await until("document.querySelector('[data-note-text]')"); await sleep(3000);
      const again = await js("({ words: document.querySelector('[data-note-text]')?.value, photo: !!document.querySelector('[data-note-photo]'), lines: (() => { const c = document.querySelector('canvas.mc-note-ink'); if (!c || !c.width) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) return true; return false; })() })");
      await frame('open-again');
      ok(`D1 [${name}] written, drawn and photographed with no signal, closed and opened again: it is all there`, again.words === 'Eleven aboard, he says. I count twelve.' && again.photo && again.lines, again);
      // the signal returns, and it is at the desk
      A.off = false;
      await go('/m/#/notes'); await sleep(6000);
      await frame('phone-notes');
      const whole = await js("(() => { const c = [...document.querySelectorAll('.mc-noteswall button.mc-card')].find((e) => /Eleven aboard/.test(e.textContent)), w = c?.querySelector('.mc-card-body'); return !!w && w.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 1; })()");
      const up = rows().find((e) => e.pageType === 'note' && (e.text || '').includes('Eleven aboard'));
      await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
      await size(1366, 844, false);
      await go('/'); await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await go('/'); await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('Eleven aboard') && (localStorage.getItem('writer-studio-journal-entries') || '').includes('np-notes')", 60000);
      await go('/#/page/np-notes'); await until("document.querySelector('[data-notes-home]')", 60000); await sleep(1500);
      await js("(() => { const b = document.querySelector('[data-notes-reach=\"all\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return null; })()"); await sleep(1500);
      const atDesk = await js("(() => { const e = document.querySelector('[data-note-page]'); return e && { words: e.textContent.slice(0, 40), picture: !!e.querySelector('img'), drawing: !!e.querySelector('canvas') }; })()");
      await frame('desk');
      // and on its Page at the desk her marks lie where she made them: the words follow her picture with nothing between
      await js(`location.hash = '#/page/${up?.id}'; null`); await until("document.querySelector('.forward-only-editor .md-fig-picture') && (document.querySelector('.forward-only-editor').textContent || '').includes('Eleven')", 60000); await sleep(2500);   // the words' own node, before they are measured
      const laid = await js("(() => { const p = document.querySelector('.forward-only-editor .md-fig-picture'), ed = document.querySelector('.forward-only-editor'); if (!p || !ed) return null; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.data.indexOf('Eleven'); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 6); return { gap: Math.round(r.getBoundingClientRect().top - p.getBoundingClientRect().bottom), line: Math.round(parseFloat(getComputedStyle(ed).lineHeight)) }; } } return null; })()");
      await frame('desk-page');
      ok(`D2 [${name}] the signal back, it goes up once, and stands in the desk's Notes with its words, picture and drawing`, !!up && up.strokes?.length > 0 && A.files.size > 0 && !!atDesk && /Eleven aboard/.test(atDesk.words) && atDesk.picture && atDesk.drawing && !!laid && laid.gap <= laid.line && whole, { whole, up: !!up, strokes: up?.strokes?.length, files: A.files.size, atDesk, laid });
      // a Page: read, one line written at its end, listened to
      await size(width, 844, true);
      await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
      await go('/'); await js('localStorage.clear(); sessionStorage.clear(); null');
      await go('/m/'); await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('p-one')"); await sleep(1500);
      await press('[data-row4] [data-menu]'); await frame('menu'); await press('[data-menu-row="pages"]', 1500);
      await frame('pages');
      await press('[data-last-page]', 1500);
      await frame('page');
      await press('[data-row-edit]', 1500);
      await app.typeKeys('She counted again.'); await sleep(1200);
      await frame('edit');
      await press('[data-done]', 2500);
      const added = await local("(all.find((e) => e.id === 'p-one') || {}).text || ''");
      await frame('page-after');
      await press('[data-row-listen]', 1200);
      const listening = await js("!!document.querySelector('.mc-aloud-row')");
      await frame('listen');
      ok(`D3 [${name}] a Page is read, takes one line at its end, and is listened to`, /She counted again\./.test(added) && listening, { added: added.slice(-40), listening });
      await press('[data-row4] [data-menu]'); await press('[data-menu-row="pages"]', 1500);
      await press('[data-board="b-people"]', 1500);
      const shown = await js("[...document.querySelectorAll('.mc-boardcards [data-card]')].length");
      await frame('board');
      ok(`D4 [${name}] her Board is shown, its four Cards`, shown === 4, shown);
      sheet.push({ name, strip });
    }
    // one sheet: a row to each walk
    const cell = 200;
    const html = `<body style="margin:0;background:#777;font:13px system-ui">${sheet.map((w) => `<div style="display:flex;gap:6px;align-items:flex-start;padding:6px"><b style="width:64px">${w.name}</b>${w.strip.map((f) => `<figure style="margin:0;width:${f.label.startsWith('desk') ? cell * 2 : cell}px"><img style="width:100%" src="data:image/png;base64,${f.data}"><figcaption>${f.label}</figcaption></figure>`).join('')}</div>`).join('')}</body>`;
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    await size(3300, 2000, false);
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(300);
    await js(`document.open(); document.write(${JSON.stringify(html)}); document.close(); null`); await sleep(3000);
    const tall = await js('Math.ceil(document.body.scrollHeight)');
    await size(3300, Math.max(600, tall), false); await sleep(1500);
    writeFileSync(path.join(FRAMES, 'walk-sheet.png'), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-WALK-DAY VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
