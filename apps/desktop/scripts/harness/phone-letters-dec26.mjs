// THE PHONE'S LETTERS (MOBILE-B; Fable's phone brief, Dec 26, section 8): her words in each look's own face and size - Arbor EB Garamond 22, Machina Source Sans 3 19, Flux Crimson Pro 21, Nomad Figtree 18 -
// and the app's own words in the look's: Arbor EB Garamond, Machina IBM Plex Sans, Flux Chakra Petch, Nomad Figtree. Measured on the built phone at /m/ (390 x 844) against a stand-in account that holds
// each theme in turn: on the note's sheet and on the Write page.
// Run:  node apps/desktop/scripts/harness/phone-letters-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 400)}]`}`); };
const WANT = 8;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let theme = 'machina';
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
const LOOKS = [
  { id: 'machina', name: 'Machina', hers: 'Source Sans 3', size: '19px', app: 'IBM Plex Sans' },
  // SUCCESSOR (Fable, Jan 1, 2027: Nick's letters for Arbor's menus, Afacad Flux, are the phone's too; her own words stay in EB Garamond). The old line, verbatim:
  //> { id: 'plateau', name: 'Arbor', hers: 'EB Garamond', size: '22px', app: 'EB Garamond' },
  { id: 'plateau', name: 'Arbor', hers: 'EB Garamond', size: '22px', app: 'Arbor Sans' },
  { id: 'flux', name: 'Flux', hers: 'Crimson Pro', size: '21px', app: 'Chakra Petch' },
  { id: 'nomad', name: 'Nomad', hers: 'Figtree', size: '18px', app: 'Figtree' },
];
const { server, url } = await serve();

try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('.mc-bar, .mc-sheet, textarea')", 30000); await sleep(2200); };
    const look = (sel) => js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const s = getComputedStyle(e); return { face: s.fontFamily.split(',')[0].replace(/["']/g, ''), size: s.fontSize }; })()`);
    const loaded = () => js("document.fonts.ready.then(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/[\"']/g, '')).join('|'))");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    for (const L of LOOKS) {
      theme = L.id;
      await openAt('/m/#/desk');
      await js("document.querySelector('.mc-plus')?.click()"); await until("document.querySelector('#mc-note')"); await sleep(1200);
      const note = await look('#mc-note');
      const inNote = await loaded();
      const appWords = await look('.mc-shell');
      await openAt('/m/#/write');
      const pad = await look('textarea.mc-pad');
      const is = (g) => !!g && g.face.startsWith(L.hers) && g.size === L.size;
      ok(`LETTERS ${L.name}: her words, on the note and on the Write page, in ${L.hers} ${L.size}, the face loaded from the app itself`, is(note) && is(pad) && inNote.includes(L.hers), { note, pad, loaded: inNote.slice(0, 200) });
      ok(`LETTERS ${L.name}: the app's own words in ${L.app}`, !!appWords && appWords.face.startsWith(L.app), appWords);
    }
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-LETTERS VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
