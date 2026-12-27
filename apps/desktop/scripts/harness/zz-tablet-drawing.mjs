// NOT A CHECK: the drawing of the tablet's two panes (MOBILE-B for Fable, Dec 27, 5:56 am: "draw me the new frame in two panes ... before you build"). Two live copies of the new frame laid side by side
// in one page: the wall of Notes or Pages on the left at 320 px with no row, the Note or the Page on the right with the row at its foot. Nothing of the product is changed by it.
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-tablet-drawing');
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
try {
  mkdirSync(FRAMES, { recursive: true });
  const made = [];
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 40000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(200); } return false; };
    for (const [look, scheme] of [['machina', 'dark'], ['plateau', 'light']]) {
      A.theme = look;
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      for (const [w, h, lie] of [[834, 1112, 'upright'], [1112, 834, 'lying']]) {
        for (const [state, left, right, width] of [['note', '#/notes', '#/note', 460], ['page', '#/library/docs', '#/doc/p-count/read', 580]]) {
          await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
          await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
          await app.cdp('Page.navigate', { url: `${url}/m/manifest.webmanifest` }); await sleep(600);
          await js(`localStorage.clear(); sessionStorage.clear(); null`);
          const wide = w - 320, inner = Math.min(wide, width);
          const frame = (id, src, style) => `<iframe id="${id}" src="${src}" style="border:0;height:${h}px;${style}"></iframe>`;
          await js(`document.open(); document.write(${JSON.stringify(`<body style="margin:0;display:flex;overflow:hidden">`)}); document.close(); null`);
          await js(`document.body.innerHTML = ${JSON.stringify(frame('l', `${url}/m/?anew${left}`, 'width:319px;border-right:1px solid rgba(128,128,128,.35)') + `<div id="pane" style="width:${wide}px;display:flex;justify-content:center">` + frame('r', 'about:blank', `width:${inner}px`) + '</div>')}; null`);
          await until("(document.getElementById('l').contentDocument?.querySelector('[data-note], [data-last-page]'))", 60000); await sleep(2500);
          await js(`localStorage.setItem('wrizo.mobile.note.main', JSON.stringify({ id: 'n-boat', to: { kind: 'unfiled' }, at: Date.now() })); document.getElementById('r').src = ${JSON.stringify(`${url}/m/?anew${right}`)}; null`);
          await until("document.getElementById('r').contentDocument?.querySelector('[data-row4]')", 60000); await sleep(3500);
          await js(`(() => { const L = document.getElementById('l').contentDocument, R = document.getElementById('r').contentDocument; const s = L.createElement('style'); s.textContent = '.mc-row4, .mc-under { display: none !important; } .mc-shell .mc-main { padding-bottom: 16px !important; }'; L.head.appendChild(s); const room = getComputedStyle(R.documentElement).getPropertyValue('--mc-room'); document.body.style.background = room; return null; })()`);
          await sleep(900);
          const data = (await app.cdp('Page.captureScreenshot', { format: 'png' })).data;
          const name = `${look}-${scheme === 'dark' ? 'night' : 'day'}-${lie}-${state}`;
          writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64'));
          made.push({ name, data, w });
          console.log(`drawn ${name}`);
        }
      }
    }
    // one sheet
    const html = `<body style="margin:0;background:#777;font:14px system-ui;display:flex;flex-wrap:wrap;gap:12px;padding:12px;width:2400px">${made.map((m) => `<figure style="margin:0;width:${Math.round(m.w * 0.5)}px"><img style="width:100%" src="data:image/png;base64,${m.data}"><figcaption>${m.name}</figcaption></figure>`).join('')}</body>`;
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 2424, height: 1600, deviceScaleFactor: 1, mobile: false });
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(300);
    await js(`document.open(); document.write(${JSON.stringify(html)}); document.close(); null`); await sleep(3000);
    const tall = await js('Math.ceil(document.body.scrollHeight)');
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 2424, height: Math.max(600, tall), deviceScaleFactor: 1, mobile: false }); await sleep(1500);
    writeFileSync(path.join(FRAMES, 'tablet-sheet.png'), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  });
} catch (e) { failed = true; console.log(`FAIL  the drawing stopped: ${e.message}`); } finally { server.close(); }
console.log(`\nTABLET-DRAWING VERIFY: ${failed ? 'FAIL' : 'PASS'}`);
process.exit(failed ? 1 : 0);
