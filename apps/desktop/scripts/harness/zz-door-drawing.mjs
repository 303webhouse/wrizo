// NOT A CHECK: the drawing of the phone's own door, signed out (MOBILE-B for Fable, Dec 27, 6:47 am: "Draw it first, four looks, by day and by night, at 390 and 360"). The room is the built Note's own (a
// signed-in phone, its field and row taken away); the mark is the look's own opening's, cloned; the form is only drawn. Nothing of the product is changed by it, and nothing can be sent from it.
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-door-drawing');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, theme: 'machina', rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const at = (day) => `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`;
const row = (id, day, more) => ({ id, text: '', projectId: null, source: 'page', origin: 'loose', createdAt: at(day), updatedAt: at(day), ...more });
const wave = [...Array(21).keys()].map((i) => ({ x: 0.12 + i * 0.03, y: 0.3 + Math.sin(i / 2) * 0.03 }));
const boat = [{ x: 0.18, y: 0.46 }, { x: 0.3, y: 0.54 }, { x: 0.66, y: 0.54 }, { x: 0.78, y: 0.45 }, { x: 0.18, y: 0.46 }];
put('drawers', { id: 'd-ferry', name: 'The Ferry Letters', order: 0, createdAt: at(1), updatedAt: at(1) });
put('projects', { id: 'pj', title: 'The Second Count', type: 'creative', drawerId: 'd-ferry', storyPlanId: null, createdAt: at(1), updatedAt: at(1) });
put('journalEntries', row('p-count', 22, { projectId: 'pj', text: 'She had her mother’s hands. Hesper Oake had said so, once, as a complaint.\n\nThe bell rang, and nobody on the ferry looked up. Twelve, he said. Then he said it again, the way a man says a number he has been paid to forget.\n\nLow water, high water, and the minute between them when the stones show through and you can walk to the Abbey if you do not mind who has walked there before you.' }));
put('journalEntries', row('b-people', 14, { pageType: 'board', projectId: 'pj', text: 'People', boxes: [['c1', 0.05, 0.05, 'Maren Oake'], ['c2', 0.52, 0.05, 'Dob'], ['c3', 0.05, 0.4, 'Hesper Oake']].map(([id, x, y, text], i) => ({ id, kind: 'text', x, y, w: 0.43, h: 0.3, z: i + 1, text })) }));
put('journalEntries', row('n-boat', 25, { pageType: 'note', text: 'Eleven aboard, he says.\nI count twelve.', strokes: [{ points: wave, tip: 'pen', nib: 'broad', ink: 'sea' }, { points: boat, tip: 'pen', nib: 'broad', ink: 'walnut' }] }));
put('journalEntries', row('n-two', 24, { pageType: 'note', text: 'Two men on the 15, about a dog.' }));
put('journalEntries', row('n-bell', 23, { pageType: 'note', text: 'What if the bell only rings when nobody is owed?' }));
put('journalEntries', row('n-names', 21, { pageType: 'note', text: 'Names for the boat\nPatience\nThe Second Count\nOwed' }));
put('journalEntries', row('n-lamp', 20, { pageType: 'note', text: 'The ferryman counts heads twice. The first time he always counts his brother.\n\nNobody has told him the brother is dead.' }));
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
      const msg = JSON.parse(body || '{}');
      for (const c of COLLECTIONS) for (const r of msg.push?.[c] ?? []) put(c, r);
      const since = msg.lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) return send(res, 200, { held: true });
    if (p === '/api/rail') return send(res, 200, { rail: null });
    if (p === '/api/prefs') return send(res, 200, { prefs: { deskTheme: { id: A.theme, at: new Date().toISOString() } } });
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
let failed = false;
// drawn in the page: the door over the look's own room
const DOOR = (look, tried) => {
  const mark = document.querySelector('.ph-open').cloneNode(true);
  mark.dataset.look = look; mark.removeAttribute('style');
  const nomad = look === 'nomad';
  const words = { in: look === 'flux' ? 'Log in' : 'Sign in', tag: 'For humans who write.', forgot: 'Forgot your password?', wrong: 'Invalid email or password', new: 'New to Wrizo? Start on your computer: write your first 100 words there, then sign in here.' };
  const s = document.createElement('style');
  s.textContent = `
    .mc-row4, .mc-list4, #mc-main > * { visibility: hidden !important; } .mc-row4 { display: none !important; }
    .zd { position: fixed; inset: 0; z-index: 9; display: flex; flex-direction: column; align-items: center; padding: 0 28px; box-sizing: border-box; color: var(--mc-tx); font-family: var(--mc-ui); }
    .zd .mk { position: relative; width: 126px; height: 40px; margin-top: min(11vh, 92px); transform: scale(1.5); }
    .zd .mk .ph-open { position: absolute !important; left: 0; top: 0; z-index: auto; }
    .zd .tag { margin: 26px 0 0; font: italic 18px/24px var(--mc-prose); color: var(--mc-dim); }
    .zd form { width: 100%; max-width: 334px; display: flex; flex-direction: column; gap: 12px; margin-top: min(6vh, 48px); }
    .zd input { box-sizing: border-box; width: 100%; height: 52px; padding: 0 14px; font: 17px var(--mc-ui); color: var(--mc-tx); background: var(--mc-bg); border: 1px solid var(--ph-bs); border-radius: 2px; outline: none; }
    .zd input.on { border-color: var(--mc-brass); border-width: 1.6px; }
    .zd .err { margin: 0; font-size: 15px; line-height: 20px; color: var(--mc-brass); text-align: center; }
    .zd .press { position: relative; height: 56px; margin-top: 6px; font: 600 17px var(--mc-ui); color: var(--ph-bi); background: var(--ph-bf); border: 1px solid var(--ph-bs); cursor: default; }
    .zd .forgot { align-self: center; min-height: 48px; display: flex; align-items: center; font-size: 15px; color: var(--mc-dim); text-decoration: underline; text-underline-offset: 3px; }
    .zd .new { margin: auto 0 calc(26px + env(safe-area-inset-bottom)); max-width: 300px; text-align: center; font-size: 14px; line-height: 21px; color: var(--mc-dim); }
    .zd[data-look='plateau'] .press { border: 0; background: var(--ph-bf); clip-path: polygon(28px 0, calc(100% - 28px) 0, 100% 50%, calc(100% - 28px) 100%, 28px 100%, 0 50%); font-family: var(--mc-prose); font-size: 20px; }
    .zd[data-look='machina'] input, .zd[data-look='machina'] .press { border-radius: 4px; }
    .zd[data-look='machina'] .press { text-transform: uppercase; letter-spacing: .18em; font-size: 15px; box-shadow: 0 8px 22px rgba(10, 14, 20, .25); }
    .zd[data-look='flux'] .beam { position: relative; width: 100%; display: flex; justify-content: center; margin-top: 6px; }
    .zd[data-look='flux'] .beam::before { content: ''; position: absolute; left: -200px; right: -200px; top: 50%; height: 2px; margin-top: -1px; background: #9debff; box-shadow: 0 0 5px 1px var(--flux-glow), 0 0 16px 3px rgba(0, 174, 239, .75); }
    .zd[data-look='flux'] .press { z-index: 1; width: 200px; margin: 0; letter-spacing: .14em; text-transform: uppercase; border-width: 1.3px; }
    .zd[data-look='flux'] input { border-left: 3px solid var(--mc-brass); }
    .zd[data-look='nomad'] input { border-radius: 26px; padding: 0 22px; border-width: 1.7px; }
    .zd[data-look='nomad'] .press { border-radius: 28px; border-width: 1.7px; letter-spacing: .06em; }
    .zd[data-look='nomad'] .new { margin-bottom: 120px; }
  `;
  document.head.appendChild(s);
  const d = document.createElement('div');
  d.className = 'zd'; d.dataset.look = look;
  d.innerHTML = `<div class="mk"></div><p class="tag">${words.tag}</p><form>
      <input ${tried ? 'value="maren@example.com"' : ''} class="${tried ? 'on' : ''}" placeholder="you@example.com" readonly>
      <input type="password" ${tried ? '' : ''} placeholder="password" readonly>
      ${tried ? `<p class="err">${words.wrong}</p>` : ''}
      ${look === 'flux' ? `<div class="beam"><button type="button" class="press">${words.in}</button></div>` : `<button type="button" class="press">${words.in}</button>`}
      <span class="forgot">${words.forgot}</span></form><p class="new">${words.new}</p>`;
  d.querySelector('.mk').appendChild(mark);
  document.body.appendChild(d);
  const press = d.querySelector('.press').getBoundingClientRect();
  return { pressBottom: Math.round(press.bottom), h: window.innerHeight };
};
try {
  mkdirSync(FRAMES, { recursive: true });
  const made = [];
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 40000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(200); } return false; };
    for (const look of ['plateau', 'machina', 'flux', 'nomad']) {
      A.theme = look;
      for (const [w, h, scheme, tried] of [[390, 844, 'light', false], [390, 844, 'dark', false], [360, 740, 'light', false], [360, 740, 'dark', false], [390, 844, 'dark', true]]) {
        await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
        await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
        await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
        await app.cdp('Page.navigate', { url: `${url}/m/manifest.webmanifest` }); await sleep(500);
        await js(`localStorage.clear(); sessionStorage.clear(); null`);
        await app.cdp('Page.navigate', { url: `${url}/m/?anew#/note` });
        await until(`document.querySelector('[data-row4]') && document.querySelector('.ph-open') && document.documentElement.dataset.dress === '${look === 'nomad' ? 'machina' : look}' && document.documentElement.hasAttribute('data-nomad') === ${look === 'nomad'}`, 60000); await sleep(3000);
        await js(`document.activeElement?.blur(); null`);
        const said = await js(`(${DOOR.toString()})(${JSON.stringify(look)}, ${tried})`);
        await sleep(1200);
        const data = (await app.cdp('Page.captureScreenshot', { format: 'png' })).data;
        const name = `${look === 'plateau' ? 'arbor' : look}-${tried ? 'wrong-try' : scheme === 'dark' ? 'night' : 'day'}-${w}`;
        writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64'));
        made.push({ name, data, w });
        console.log(`drawn ${name}  press ends at ${said.pressBottom} of ${said.h}`);
      }
    }
    // one sheet: a row to a look, five across
    const rows = ['arbor', 'machina', 'flux', 'nomad'].map((l) => `<div style="display:flex;gap:14px;align-items:flex-start">${made.filter((m) => m.name.startsWith(l)).map((m) => `<figure style="margin:0;width:${m.w}px"><img style="width:100%" src="data:image/png;base64,${m.data}"><figcaption>${m.name}</figcaption></figure>`).join('')}</div>`).join('');
    const html = `<body style="margin:0;background:#888;font:16px system-ui;display:flex;flex-direction:column;gap:18px;padding:14px;width:max-content">${rows}</body>`;
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 2000, height: 1600, deviceScaleFactor: 1, mobile: false });
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(300);
    await js(`document.open(); document.write(${JSON.stringify(html)}); document.close(); null`); await sleep(3000);
    const size = await js('[Math.ceil(document.body.scrollWidth), Math.ceil(document.body.scrollHeight)]');
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: false }); await sleep(1500);
    writeFileSync(path.join(FRAMES, 'door-sheet.png'), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  });
} catch (e) { failed = true; console.log(`FAIL  the drawing stopped: ${e.message}`); } finally { server.close(); }
console.log(`\nDOOR-DRAWING VERIFY: ${failed ? 'FAIL' : 'PASS'}`);
process.exit(failed ? 1 : 0);
