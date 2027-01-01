// THE PHONE'S THEMES, SETTINGS, MINIMAL VIEW AND OPENINGS (VISUAL-B; Fable, Dec 26, 11:21 pm; phone brief 2, 5 and 7). Measured on the built phone at /m/?anew against a stand-in account, at 360 x 780 and 412 x 892.
//   M1  the Menu has Themes, Settings and Minimal View after Search, every row 48 px or more and inside the window, in all four looks
//   T1  Themes: four tiles two by two, the worn one marked, Minimal View under them; no Page row
//   T2  picking one wears it, opens a blank Note and plays its opening; the pick holds after a reload though the desk says another
//   T3  a touch ends the opening at once; with reduced motion there is none
//   N1  Minimal View takes Nomad's dunes away, is kept after a reload, and the Menu says it is on
//   F1  Fugue (Dec 31): what she can press at the foot is a word in capitals between two slashes, with no sign, on one line at 360; each group of the Menu hangs on one slash, a row's half step to the right for every row above its foot
//   F2  Fugue's own letters are there, and its words read on both tones of its room, by day and by night
//   S1  Settings: Account, Photos, Log Out, and no row for what is not there
//   S2  Log Out with a note that has not reached her account holds, and says so
//   S3  Log Out with everything there signs this phone out
//   R1  each look's room stands behind everything, by day and by night (Arbor's leaves and lamp, Machina's arcs, Flux's grid); Minimal View takes it away; a wall of her Notes is no white floor at night
// Run:  node apps/desktop/scripts/harness/phone-themes-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = process.env.WS_FRAMES || path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-phone-themes');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${JSON.stringify(got).slice(0, 600)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
let theme = 'machina', down = false;
const has = new Set();   // ids pushed to the stand-in account
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = ''; for await (const chunk of req) body += chunk;
    if (down && (p.startsWith('/api/') || p.startsWith('/auth/logout'))) return send(res, 503, { error: 'down' });
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: 'mara@example.test', name: 'Mara Quay' });
    if (p.startsWith('/api/card-held/')) return send(res, 200, { held: has.has(p.slice('/api/card-held/'.length)) });
    if (p === '/api/sync') { try { for (const e of JSON.parse(body).push?.journalEntries ?? []) { has.add(e.id); for (const b of e.boxes ?? []) has.add(b.id); } } catch { /* nothing pushed */ } }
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

try {
  mkdirSync(FRAMES, { recursive: true });
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(900); await until("document.querySelector('[data-row4], [data-note-text], .mc-head')"); await sleep(600); };
    const tap = async (sel, wait = 500) => { const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!at) return false; for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 }); await sleep(wait); return true; };
    const size = (width, height) => app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
    const frame = async (name) => writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
    const dress = () => js("document.documentElement.hasAttribute('data-nomad') ? 'nomad' : document.documentElement.getAttribute('data-dress')");
    const fresh = async (look) => { theme = look; await openAt('/m/?anew#/notes'); await js('localStorage.clear(); null'); await openAt('/m/?anew#/notes'); await until(`document.documentElement.getAttribute('data-dress')`); await sleep(400); };
    const menu = () => tap('[data-row4] [data-menu]');

    const rows = {};
    for (const look of ['machina', 'plateau', 'flux', 'nomad', 'volant']) for (const [w, h] of [[360, 780], [412, 892]]) {   // (Fugue with them since Dec 31)
      await size(w, h); await fresh(look); await menu();
      rows[`${look} ${w}`] = await js("[...document.querySelectorAll('[data-menu-row]')].map((e) => { const r = (e.querySelector('.mc-fx') ?? e).getBoundingClientRect(), box = e.getBoundingClientRect(); return { key: e.dataset.menuRow, h: Math.round(Math.max(box.height, r.height)), top: Math.round(box.top), bottom: Math.round(box.bottom), l: Math.round(box.left), rt: Math.round(box.right), vh: innerHeight, vw: innerWidth }; })");
      await frame(`${look}-${w}-menu`);
    }
    ok('M1 the Menu has Themes, Settings and Minimal View after Search, every row 48 px or more and inside the window', Object.values(rows).every((r) => r.map((x) => x.key).join() === 'new,open,notes,pages,search,themes,settings,minimal' && r.every((x) => x.h >= 48 && x.top >= 0 && x.bottom <= x.vh && x.l >= 0 && x.rt <= x.vw)), Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, [r.map((x) => x.key).join(), r.filter((x) => !(x.h >= 48 && x.top >= 0 && x.bottom <= x.vh && x.l >= 0 && x.rt <= x.vw)).map((x) => [x.key, x.h, x.top, x.bottom, x.l, x.rt])]])));

    const switches = {};
    for (const look of ['machina', 'plateau', 'flux', 'nomad', 'volant']) for (const [w, h] of [[360, 780], [412, 892]]) {   // (Fugue with them since Dec 31)
      await size(w, h); await fresh(look); await menu(); await tap('[data-menu-row="themes"]', 900);
      const seen = await js("(() => ({ tiles: [...document.querySelectorAll('[data-ph-tile]')].map((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return { id: e.dataset.phTile, on: e.getAttribute('aria-pressed'), ground: c.backgroundImage !== 'none' || c.backgroundColor !== 'rgba(0, 0, 0, 0)', ring: c.borderTopStyle !== 'none' && parseFloat(c.borderTopWidth) >= 2 && c.borderTopColor !== 'rgba(0, 0, 0, 0)', w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), l: Math.round(r.left), rt: Math.round(r.right) }; }), min: !!document.querySelector('[data-ph-row=\"minimal\"]'), rows: [...document.querySelectorAll('[data-phone-themes] [data-ph-row]')].map((e) => e.dataset.phRow).join(), vw: innerWidth }))()");
      await frame(`${look}-${w}-themes`);
      // the switch, off and then on (and off again)
      const sw = () => js("(() => { const i = document.querySelector('[data-ph-row=\"minimal\"] i'), a = getComputedStyle(i, '::after'), b = getComputedStyle(i, '::before'); return { left: a.left, knob: a.backgroundColor, turned: a.transform !== 'none', line: b.display !== 'none' && b.content !== 'none' && b.content !== 'normal' }; })()");
      const off = await sw(); await tap('[data-ph-row="minimal"]', 500); const on = await sw(); await tap('[data-ph-row="minimal"]', 500);
      switches[`${look} ${w}`] = { off, on };
      await menu(); await tap('[data-menu-row="settings"]', 700); await frame(`${look}-${w}-settings`);
      // SUCCESSOR (Fable, Dec 31: Fugue is the fifth, under the four). The old line, verbatim:
//>       const two = seen.tiles.length === 4 && seen.tiles[0].top === seen.tiles[1].top && seen.tiles[2].top === seen.tiles[3].top && seen.tiles[2].top > seen.tiles[0].top;
      const two = seen.tiles.length === 5 && seen.tiles[4].top > seen.tiles[2].top && seen.tiles[4].l === seen.tiles[0].l && seen.tiles[0].top === seen.tiles[1].top && seen.tiles[2].top === seen.tiles[3].top && seen.tiles[2].top > seen.tiles[0].top;
      ok(`T1 [${look} ${w}] the tiles two by two, Fugue's under them, hers marked, Minimal View at the foot, no Page row`, two && seen.tiles.every((t) => t.w >= 48 && t.h >= 48 && t.l >= 0 && t.rt <= seen.vw && t.on === String(t.id === look) && t.ground && t.ring === (t.id === look)) && seen.tiles[1].rt - seen.tiles[0].l >= Math.min(seen.vw, 560) - 60 && seen.rows === 'minimal', seen);
    }

    const rooms = {};
    for (const scheme of ['dark', 'light']) {
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      for (const look of ['plateau', 'machina', 'flux', 'volant']) {
        await size(412, 892); await fresh(look); await sleep(400);
        rooms[`${look} ${scheme}`] = await js("(() => { const r = document.querySelector('.ph-room'); if (!r) return null; const seen = [...r.children].filter((c) => getComputedStyle(c).display !== 'none').map((c) => c.getAttribute('class')); const s = getComputedStyle(r); const wall = document.querySelector('.mc-body'); return { seen, z: s.zIndex, press: s.pointerEvents, wall: wall ? getComputedStyle(wall).backgroundColor : null }; })()");
        await frame(`room-${look}-${scheme}`);
        // it is seen: the screen differs without it
        const shot = async () => (await app.cdp('Page.captureScreenshot', { format: 'png' })).data;
        await js("document.activeElement?.blur?.(); null"); await sleep(200);
        const lit = await shot(); await js("document.querySelector('.ph-room').style.visibility = 'hidden'; null"); await sleep(200);
        rooms[`${look} ${scheme}`].onScreen = lit !== (await shot()); await js("document.querySelector('.ph-room').style.visibility = ''; null");
        await menu(); await tap('[data-menu-row="minimal"]', 400);
        rooms[`${look} ${scheme}`].minimal = await js("getComputedStyle(document.querySelector('.ph-room')).display");
        await js("localStorage.removeItem('wz.phoneMinimal'); null");
      }
    }
    const clear = 'rgba(0, 0, 0, 0)';
    ok('T4 the switch is each look\'s own, dark at one end and lit at the other: Arbor\'s small square on a line, Flux\'s and Machina\'s knob in its track, Nomad\'s ring that fills', Object.entries(switches).every(([k, { off, on }]) => {
      const look = k.split(' ')[0];
      if (look === 'nomad') return off.knob === clear && on.knob !== clear;
      return off.knob !== clear && on.knob !== clear && off.knob !== on.knob && parseFloat(on.left) > parseFloat(off.left) + 10 && (look === 'plateau' ? off.turned && off.line : !off.line);
    }), Object.fromEntries(Object.entries(switches).map(([k, { off, on }]) => [k, [off.left, off.knob, on.left, on.knob]])));

    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    // SUCCESSOR (Fable, Dec 31: Fugue's room is two folds of light). The old line, verbatim:
//>     const own = { plateau: 'ph-room-arbor', machina: 'ph-room-machina', flux: 'ph-room-flux' };
    const own = { plateau: 'ph-room-arbor', machina: 'ph-room-machina', flux: 'ph-room-flux', volant: 'ph-room-fugue' };
    ok('R1 each look\'s room stands behind everything, by day and by night; Minimal View takes it away; a wall of her Notes is no white floor', Object.entries(rooms).every(([k, r]) => !!r && r.seen.join() === own[k.split(' ')[0]] && r.z === '-1' && r.press === 'none' && r.onScreen && r.minimal === 'none' && r.wall === 'rgba(0, 0, 0, 0)'), Object.fromEntries(Object.entries(rooms).map(([k, r]) => [k, r && [r.seen.length, r.onScreen, r.minimal, r.wall]])));

    await size(360, 780); await fresh('volant'); await sleep(500);
    const foot = await js("[...document.querySelectorAll('[data-row4] .mc-b4')].map((b) => { const r = b.getBoundingClientRect(), w = b.querySelector('.mc-wd'), s = getComputedStyle(b, '::before'), z = getComputedStyle(b, '::after'); return { word: w.textContent, caps: getComputedStyle(w).textTransform, sign: getComputedStyle(b.querySelector('.mc-fx')).display, h: Math.round(r.height), w: Math.round(r.width), top: Math.round(r.top), l: Math.round(r.left), rt: Math.round(r.right), before: s.content !== 'none' && parseFloat(s.width) > 1, after: z.content !== 'none' && parseFloat(z.width) > 1, lean: s.transform }; })");
    await menu();
    const hung = await js("[...document.querySelectorAll('[data-menu-row]')].map((e) => { const z = getComputedStyle(e, '::after'); return { key: e.dataset.menuRow, rt: Math.round(e.getBoundingClientRect().right), gap: e.classList.contains('mc-gap'), slash: z.content !== 'none' && Math.round(parseFloat(z.height)) === 48, sign: getComputedStyle(e.querySelector('.mc-fx')).display }; })");
    const stands = hung.every((r, i) => r.slash && r.sign === 'none' && (i === 0 || r.gap || hung[i - 1].rt - r.rt === 24)) && hung.filter((r, i) => i === hung.length - 1 || hung[i + 1].gap).every((r, _, all) => r.rt === all[0].rt);
    ok('F1 in Fugue a press at the foot is a word in capitals between two slashes, and each group of the Menu hangs on one', foot.length >= 3 && foot.every((b, i) => b.caps === 'uppercase' && b.sign === 'none' && b.h >= 48 && b.w >= 48 && b.top === foot[0].top && b.l >= 0 && b.rt <= 360 && b.before && b.lean !== 'none' && (i < foot.length - 1 || b.after)) && stands, { foot, hung });
    const reads = {};
    for (const scheme of ['dark', 'light']) {
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] }); await sleep(300);
      reads[scheme] = await js("(() => { const v = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }, ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return Math.round(((x + 0.05) / (y + 0.05)) * 10) / 10; }; return ['--mc-tx', '--mc-dim', '--ph-act'].flatMap((w) => ['--mc-room', '--pf-light'].map((g) => [w, g, ratio(v(w), v(g))])); })()");
    }
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    const jost = await js("document.fonts.ready.then(() => [...document.fonts].some((f) => /Fugue Jost/.test(f.family) && f.status === 'loaded') && getComputedStyle(document.querySelector('[data-row4] .mc-wd')).fontFamily.includes('Fugue Jost'))");
    ok('F2 Fugue has its own letters, and its words read on both tones of its room, by day and by night', jost === true && Object.values(reads).every((r) => r.length === 6 && r.every(([, , n]) => n >= 4.5)), { jost, reads });

    await size(412, 892); await fresh('machina'); await menu(); await tap('[data-menu-row="themes"]', 900);
    await tap('[data-ph-tile="flux"]', 150);
    const playing = await js("({ hash: location.hash, look: document.querySelector('.ph-open')?.dataset.look ?? null, shown: (() => { const o = document.querySelector('.ph-open [data-op-look=\"flux\"] [data-op-o]'); return !!o && o.getBoundingClientRect().width > 0; })(), words: document.querySelector('[data-note-text]')?.value })");
    await sleep(1200);
    const after = await js("({ look: document.querySelector('.ph-open')?.dataset.look ?? null, caret: document.querySelector('[data-note-text]')?.style.caretColor })");
    const worn = await dress();
    await openAt('/m/?anew#/notes'); await sleep(900);
    const held = await dress();
    ok('T2 picking one wears it, opens a blank Note and plays its opening, and holds after a reload though the desk says another', playing.hash.startsWith('#/note') && playing.look === 'flux' && playing.shown && playing.words === '' && after.look === null && after.caret === '' && worn === 'flux' && held === 'flux', { playing, after, worn, held });

    for (const look of ['plateau', 'machina', 'flux', 'nomad', 'volant']) for (const [w, h] of [[360, 780], [412, 892]]) {
      await size(w, h); await fresh(look === 'machina' ? 'plateau' : 'machina'); await menu(); await tap('[data-menu-row="themes"]', 900); await tap(`[data-ph-tile="${look}"]`, 420);
      await frame(`${look}-${w}-opening`);
    }
    await fresh('machina'); await menu(); await tap('[data-menu-row="themes"]', 900); await tap('[data-ph-tile="nomad"]', 120);
    const before = await js("document.querySelector('.ph-open')?.dataset.look ?? null");
    for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: 200, y: 500, button: 'left', clickCount: 1 });
    await sleep(60);
    const touched = await js("document.querySelector('.ph-open')?.dataset.look ?? null");
    await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await fresh('machina'); await menu(); await tap('[data-menu-row="themes"]', 900); await tap('[data-ph-tile="flux"]', 150);
    const calm = await js("document.querySelector('.ph-open')?.dataset.look ?? null");
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    ok('T3 a touch ends the opening at once, and with reduced motion there is none', before === 'nomad' && touched === null && calm === null, { before, touched, calm });

    await fresh('nomad'); await menu(); await tap('[data-menu-row="minimal"]', 500);
    const off = await js("({ attr: document.documentElement.hasAttribute('data-minimal'), dunes: (() => { const u = document.querySelector('.mc-under'); return u ? getComputedStyle(u).display : 'none'; })() })");
    await openAt('/m/?anew#/notes');
    const kept = await js("document.documentElement.hasAttribute('data-minimal')");
    await menu();
    const said = await js("document.querySelector('[data-menu-row=\"minimal\"]')?.getAttribute('aria-checked')");
    await frame('nomad-minimal');
    ok('N1 Minimal View takes the dunes away, is kept after a reload, and the Menu says it is on', off.attr && off.dunes === 'none' && kept && said === 'true', { off, kept, said });
    await tap('[data-menu-row="minimal"]', 400);

    await fresh('plateau'); await menu(); await tap('[data-menu-row="settings"]', 900);
    const set = await js("({ rows: [...document.querySelectorAll('[data-phone-settings] [data-ph-row]')].map((e) => e.dataset.phRow).join(), account: document.querySelector('[data-ph-row=\"account\"] i')?.textContent })");
    await frame('plateau-settings');
    // SUCCESSOR (FIX, Dec 31; Settings has a Letter Size row now, d6c95f34c). The old line, verbatim:
//>     ok('S1 Settings has Account, Photos and Log Out, and no row for what is not there', set.rows === 'account,photos,logout' && set.account === 'Mara Quay', set);
    ok('S1 Settings has Account, Letter Size, Photos and Log Out, and no row for what is not there', set.rows === 'account,letters,photos,logout' && set.account === 'Mara Quay', set);

    down = true;
    await openAt('/m/?anew#/note'); await until("document.querySelector('[data-note-text]')"); await sleep(500);
    await js("document.querySelector('[data-note-text]').focus(); null"); await app.typeKeys('Held on this phone'); await sleep(1200);
    await openAt('/m/?anew#/settings'); await tap('[data-ph-row="logout"]', 12000);
    const stay = await js("({ says: document.querySelector('[data-ph-says]')?.textContent ?? '', here: !!document.querySelector('[data-phone-settings]'), out: Object.keys(localStorage).some((k) => /signed.?out/i.test(k) && localStorage.getItem(k)) })");
    ok('S2 Log Out holds while a note has not reached her account, and says so', stay.here && !stay.out && /saved yet/.test(stay.says), stay);
    down = false;
    await openAt('/m/?anew#/notes'); await sleep(5000);
    await openAt('/m/?anew#/settings'); await tap('[data-ph-row="logout"]', 6000);
    const gone = await js("({ out: Object.keys(localStorage).some((k) => /signed.?out/i.test(k) && localStorage.getItem(k)), settings: !!document.querySelector('[data-phone-settings]'), says: document.querySelector('[data-ph-says]')?.textContent ?? '' })");
    ok('S3 with everything there, Log Out signs this phone out', gone.out && !gone.settings, gone);
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 600)); }
finally { server.close(); }
console.log(`PHONE-THEMES-DEC27 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
