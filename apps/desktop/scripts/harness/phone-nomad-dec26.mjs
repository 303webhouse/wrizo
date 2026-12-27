// NOMAD'S OWN ROOM ON THE PHONE (MOBILE-B; Fable, Dec 26, 9:52 pm: "dunes over the foot, the glow, his night without stars"; the mock-up's colours, foot.css / phone.css / ground2.js). Behind ?anew with the
// rest of the new phone; the old screens and the other looks keep what they had. On the built phone at /m/ (390 x 844) against a stand-in account that wears Nomad. The contrast of the row's signs over
// the dunes is measured from a picture of the screen itself.
// Run:  node apps/desktop/scripts/harness/phone-nomad-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-phone-nomad');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 700)}]`}`); };
const WANT = 7;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let theme = 'nomad';
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    for await (const chunk of req) void chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') return send(res, 200, { serverTime: new Date().toISOString(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, []])), rejected: [] });
    if (p === '/api/prefs') return send(res, 200, { prefs: { deskTheme: { id: theme, at: new Date().toISOString() } } });
    if (p.startsWith('/api/')) return send(res, 200, { rail: null });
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
const near = (a, b) => !!a && a.length >= 3 && b.every((v, i) => Math.abs(a[i] - v) <= 6);

try {
  mkdirSync(FRAMES, { recursive: true });
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('[data-note-text], .mc-head, .mc-bar')", 30000); await sleep(2200); };
    const scheme = (value) => app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] });
    const shot = async (name) => { const data = (await app.cdp('Page.captureScreenshot', { format: 'png' })).data; writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); return data; };
    const room = () => js(`(() => { const n = (c) => (c.match(/[\\d.]+/g) || []).map(Number); const text = document.querySelector('[data-note-text]') || document.querySelector('.mc-body') || document.body;
      const dune = document.querySelector('.mc-dune'), under = document.querySelector('.mc-under'), b = dune?.getBoundingClientRect(), shown = !!dune && getComputedStyle(dune).display !== 'none' && b.height > 0;
      const glow = under ? getComputedStyle(under, '::before') : null;
      const onTop = [...document.querySelectorAll('[data-row4] button')].every((e) => { const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!at && e.contains(at); });
      return { ground: n(getComputedStyle(document.documentElement).backgroundColor), ink: n(getComputedStyle(text).color), dune: shown ? { bottom: Math.round(innerHeight - b.bottom), height: Math.round(b.height), width: Math.round(b.width) } : null,
        glow: !!glow && glow.content !== 'none' && /radial-gradient/.test(glow.backgroundImage), onTop, anew: document.documentElement.hasAttribute('data-anew') }; })()`);
    // the colour just outside each of the row's circles (to the left, level with its middle), against the circle's own line, from the picture of the screen
    const signs = (data) => js(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${data}'; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const k = img.width / innerWidth;
      const lum = (p) => { const [r, gr, b] = p.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gr + 0.0722 * b; };
      return [...document.querySelectorAll('[data-row4] button .mc-fx')].flatMap((fx) => { const r = fx.getBoundingClientRect(), ink = (getComputedStyle(fx).borderTopColor.match(/[\\d.]+/g) || []).slice(0, 3).map(Number);
        return [[r.left - 6, r.top + r.height / 2], [r.right + 6, r.top + r.height / 2], [r.left + r.width / 2, r.top - 6], [r.left + r.width / 2, r.bottom + 5]].map(([x, y]) => { const p = [...g.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data].slice(0, 3); const a = lum(ink), b = lum(p); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 10) / 10; }); }); })()`);
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });

    const got = {};
    for (const s of ['dark', 'light']) {
      await scheme(s);
      await openAt('/m/?anew');
      got[s] = await room();
      got[s].signs = await signs(await shot(`note-${s}`));
      await openAt('/m/?anew#/notes');
      // one sky from the head down to the dunes: the largest step between two neighbouring rows of the picture, down the clear left edge
      got[s].step = await js(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${await shot(`notes-${s}`)}'; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(6, 100, 1, 600).data; let most = 0; for (let i = 4; i < d.length; i += 4) for (let k = 0; k < 3; k += 1) most = Math.max(most, Math.abs(d[i + k] - d[i - 4 + k])); return most; })()`);
    }
    ok('P1 by night his room is his own dark red-brown with cream letters; by day his paper with dark olive letters', near(got.dark.ground, [20, 7, 8]) && near(got.dark.ink, [240, 233, 214]) && near(got.light.ground, [245, 234, 216]) && near(got.light.ink, [31, 36, 21]), { dark: got.dark, light: got.light });
    ok('P2 the dunes stand over the foot, the whole width, behind the row, day and night', ['dark', 'light'].every((s) => got[s].dune && got[s].dune.bottom <= 0 && got[s].dune.height >= 120 && got[s].dune.height <= 150 && got[s].dune.width >= 388 && got[s].onTop), { dark: got.dark.dune, light: got.light.dune, onTop: [got.dark.onTop, got.light.onTop] });
    ok('P3 by night a warm glow stands over the dunes; by day there is none; there are no stars', got.dark.glow && !got.light.glow && !(await js("!!document.querySelector('[class*=star]')")), { dark: got.dark.glow, light: got.light.glow });
    ok('P4 the row\'s signs keep 3 to 1 against what is behind them, over the dunes too', ['dark', 'light'].every((s) => got[s].signs?.length >= 8 && got[s].signs.every((v) => v >= 3)), { dark: got.dark.signs, light: got.light.signs });
    ok('P7 one sky from the head to the dunes: no hard edge where a list ends', got.dark.step <= 5 && got.light.step <= 5, { dark: got.dark.step, light: got.light.step });
    await scheme('light');
    const others = {};
    for (const look of ['plateau', 'flux', 'machina']) { theme = look; await openAt('/m/?anew#/notes'); others[look] = await room(); }
    theme = 'nomad';
    ok('P5 the other looks have no dunes and no glow', Object.values(others).every((r) => r && !r.dune && !r.glow), others);
    await openAt('/m/?anew=0#/desk');
    const old = await room();
    ok('P6 without ?anew the old screens keep their own room', !old.anew && !old.dune && near(old.ground, [243, 244, 245]), old);
    await scheme('dark');
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-NOMAD VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
