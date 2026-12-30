// DRAWING ON THE NOTE (MOBILE-B; Fable's phone brief, Dec 26, 1, 3 and 4; Fable, 9:52 pm: ink on the Note, the computer's side included). One sheet: her words and her ink. A pen draws with no button;
// a finger draws only while Draw is lit; two fingers move and leave no stroke. While she draws the row is Draw (lit), three inks, the eraser, Undo, the keyboard. Kept at each lift of the pen, and the
// note with ink is a Page of type 'note'. On the built phone at /m/?anew (390 x 844, a touch phone) against a stand-in account.
// Run:  node apps/desktop/scripts/harness/phone-ink-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-phone-ink');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 700)}]`}`); };
const WANT = 10;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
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
      for (const c of COLLECTIONS) for (const row of msg.push?.[c] ?? []) put(c, row);
      const since = msg.lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: A.rows.journalEntries.has(id) || [...A.rows.journalEntries.values()].some((v) => (v.row.boxes ?? []).some((b) => b.id === id)) }); }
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
const rows = () => [...A.rows.journalEntries.values()].map((v) => v.row);

try {
  mkdirSync(FRAMES, { recursive: true });
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('[data-note-text], .mc-head')", 30000); await sleep(2000); };
    const tap = async (sel, wait = 500) => { const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!at) return false; for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 }); await sleep(wait); return true; };
    const type = async (text) => { await js("(() => { const e = document.querySelector('[data-note-text]'); e?.focus(); e?.setSelectionRange(e.value.length, e.value.length); return null; })()"); await app.typeKeys(text); };
    const path10 = (x0, y0) => [...Array(10).keys()].map((i) => [x0 + i * 14, y0 + (i % 2) * 10]);
    const finger = async (pts) => { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1], id: 1 }] }); for (const [x, y] of pts.slice(1)) await app.cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id: 1 }] }); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(500); };
    const pen = async (pts) => { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pts[0][0], y: pts[0][1], pointerType: 'pen' }); await sleep(120); await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: pts[0][0], y: pts[0][1], button: 'left', clickCount: 1, pointerType: 'pen', force: 0.6 }); for (const [x, y] of pts.slice(1)) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1, pointerType: 'pen', force: 0.6 }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pts.at(-1)[0], y: pts.at(-1)[1], button: 'left', clickCount: 1, pointerType: 'pen' }); await sleep(600); };
    const queued = () => js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.waiting.')).flatMap((k) => JSON.parse(localStorage.getItem(k)).notes.map((n) => ({ text: n.text, strokes: (n.strokes || []).map((s) => ({ ink: s.ink || null, eraser: !!s.eraser, n: s.points.length })) })))");
    const strokesNow = async () => (await queued())[0]?.strokes ?? [];
    const inkAt = (pts) => js(`(() => { const c = document.querySelector('canvas.mc-note-ink'); if (!c || !c.width) return 0; const r = c.getBoundingClientRect(), k = c.width / r.width, g = c.getContext('2d'); let hit = 0; for (const [x, y] of ${JSON.stringify(pts)}) { const d = g.getImageData(Math.max(0, Math.round((x - r.left) * k) - 3), Math.max(0, Math.round((y - r.top) * k) - 3), 7, 7).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { hit += 1; break; } } return hit; })()`);
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

    await openAt('/m/?anew');
    await type('The causeway at low water.'); await sleep(900);
    await tap('[data-row4] [data-row-draw]', 700);
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 1, mobile: true }); await sleep(600);
    const bar = await js("(() => { const n = document.querySelector('[data-draw-row]'); if (!n) return null; const bs = [...n.querySelectorAll('button')]; return { names: bs.map((b) => b.getAttribute('aria-label')).join(), small: bs.filter((b) => { const r = b.getBoundingClientRect(); return r.width < 48 || r.height < 48; }).length, lit: bs[0]?.getAttribute('aria-pressed'), sizes: bs.map((b) => { const r = b.getBoundingClientRect(); return `${Math.round(r.width * 10) / 10}x${Math.round(r.height * 10) / 10}`; }).join(), wide: document.documentElement.scrollWidth - innerWidth, typing: document.activeElement === document.querySelector('[data-note-text]'), row: getComputedStyle(document.querySelector('[data-row4]') || document.body).visibility }; })()");
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; Fable, Dec 26, 11:51 pm: the inks stand in the drawing's order, dark, teal, red). As it stood:
    //> ok('I1 Draw on a Note with words: a drawing row stands in the row\'s place (Draw lit, Walnut, Oxblood, Sea, Eraser, Undo, Keyboard), 48 px each, nothing sideways; the keyboard is put away', bar && bar.names === 'Draw,Walnut,Oxblood,Sea,Eraser,Undo,Keyboard' && bar.small === 0 && bar.lit === 'true' && bar.wide <= 0 && !bar.typing && bar.row === 'hidden', bar);
    ok('I1 Draw on a Note with words: a drawing row stands in the row\'s place (Draw lit, Walnut, Oxblood, Sea, Eraser, Undo, Keyboard), 48 px each, nothing sideways; the keyboard is put away', bar && bar.names === 'Draw,Walnut,Sea,Oxblood,Eraser,Undo,Keyboard' && bar.small === 0 && bar.lit === 'true' && bar.wide <= 0 && !bar.typing && bar.row === 'hidden', bar);
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); await sleep(600);
    const one = path10(70, 320);
    const y0 = await js('window.scrollY');
    await finger(one);
    const s1 = await strokesNow(), h1 = await inkAt(one);
    await frameShot('lit');
    ok('I2 while Draw is lit a finger draws: the line is on the sheet and kept at once, her words as they were, the page not moved', h1 >= 8 && s1.length === 1 && s1[0].n >= 5 && (await js("document.querySelector('[data-note-text]').value")) === 'The causeway at low water.' && (await js('window.scrollY')) === y0, { h1, s1 });

    await tap('[data-draw-stop]', 600);
    await finger(path10(70, 420));
    const s2 = await strokesNow();
    await pen(path10(70, 480));
    const s3 = await strokesNow(), h3 = await inkAt(path10(70, 480));
    ok('I3 with Draw not lit a finger draws nothing, and a pen draws with no button', s2.length === 1 && s3.length === 2 && h3 >= 8, { s2, s3, h3 });

    await tap('[data-row4] [data-row-draw]', 600);
    await tap('[data-ink="oxblood"]', 300);
    await finger(path10(70, 560));
    const s4 = await strokesNow();
    await tap('[data-draw-row] [data-undo]', 500);
    const s5 = await strokesNow();
    await tap('[data-eraser]', 300);
    await finger(path10(70, 320));
    const s6 = await strokesNow(), h6 = await inkAt(path10(70, 320));
    ok('I4 the ink picked is the line\'s; Undo takes the last line; the eraser rubs out what it passes over', s4.length === 3 && s4[2].ink === 'oxblood' && s5.length === 2 && s6.length === 3 && s6[2].eraser && h6 <= 2, { s4, s5, s6, h6 });

    await js("window.scrollTo(0, 0)");
    const before = await strokesNow();
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 90, y: 600, id: 1 }] });
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 90, y: 600, id: 1 }, { x: 220, y: 600, id: 2 }] });
    for (let i = 1; i <= 8; i += 1) await app.cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 90, y: 600 - i * 30, id: 1 }, { x: 220, y: 600 - i * 30, id: 2 }] });
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(600);
    const after = await strokesNow();
    ok('I5 two fingers move and leave no line (the one the first had begun is thrown away)', after.length === before.length, { before: before.length, after: after.length });

    await openAt('/m/?anew');
    const back = await js("({ words: document.querySelector('[data-note-text]')?.value, lines: !!document.querySelector('canvas.mc-note-ink') })");
    const h7 = await inkAt(path10(70, 480));
    await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="notes"]', 4000);
    const pages = rows().filter((e) => e.pageType === 'note' && !e.deletedAt);
    const cards = rows().filter((e) => e.pageType === 'board' && !e.deletedAt).flatMap((e) => (e.boxes ?? []).filter((b) => !b.deletedAt && !b.purgedAt && (b.text || '').includes('causeway')));
    const listed = await js("[...document.querySelectorAll('.mc-notes .mc-card')].map((e) => e.textContent.includes('causeway'))");
    ok('I6 back within ten minutes the drawing is there; left, the account holds one Page of type note with her words and her lines, in her Notes, and no Card', back.words === 'The causeway at low water.' && h7 >= 8 && pages.length === 1 && pages[0].strokes.length === 3 && pages[0].text === 'The causeway at low water.' && cards.length === 0 && listed.filter(Boolean).length === 1, { back, h7, pages: pages.map((p) => ({ t: p.text, n: p.strokes?.length })), cards: cards.length, listed });

    await openAt('/m/?anew#/sketch');
    const icon = await js("({ hash: location.hash, value: document.querySelector('[data-note-text]')?.value ?? null, lit: !!document.querySelector('[data-draw-row]'), typing: document.activeElement === document.querySelector('[data-note-text]') })");
    ok('I7 the icon\'s Drawing opens a blank Note with Draw lit and no keyboard', icon.hash === '#/note' && icon.value === '' && icon.lit && !icon.typing, icon);

    // "3 to 1 for every sign" (the brief, 10): each ink's dot is ringed so it can be seen on the row it stands on, by night and by day
    const rings = {};
    for (const scheme of ['dark', 'light']) {
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      await openAt('/m/?anew#/sketch');
      rings[scheme] = await js("(() => { const n = (c) => (c.match(/[\\d.]+/g) || []).map(Number); const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; return [...document.querySelectorAll('[data-draw-row] [data-ink]')].map((b) => { const dot = b.querySelector('.mc-dot'); let at = b, bg = [0, 0, 0, 0]; while (at && !(bg.length === 3 || bg[3] > 0.5)) { bg = n(getComputedStyle(at).backgroundColor); at = at.parentElement; } const ds = getComputedStyle(dot), z = lum(bg), best = [n(ds.backgroundColor), parseFloat(ds.borderTopWidth) > 0 ? n(ds.borderTopColor) : null].filter(Boolean).map((c) => { const a = lum(c); return (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05); }); return Math.round(Math.max(...best) * 10) / 10; }); })()");
    }
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; the drawing's row: an ink is seen by its own colour or by its ring, and in Arbor and Nomad nothing stands behind it). As it stood:
    //> ok('I8 each ink\'s dot can be seen on the row, by night and by day: its ring is 3 to 1 or better', ['dark', 'light'].every((s) => rings[s]?.length === 3 && rings[s].every((v) => v >= 3)), rings);
    ok('I8 each ink\'s dot can be seen on the row, by night and by day: its colour or its ring is 3 to 1 or better', ['dark', 'light'].every((s) => rings[s]?.length === 3 && rings[s].every((v) => v >= 3)), rings);

    // A PEN ALWAYS WINS (Fable, Dec 26, 11:18 pm): her hand rests first and begins a line, then the pen comes down
    await openAt('/m/?anew');
    if (await js("!!document.querySelector('[data-note-plus]')")) await tap('[data-note-plus]', 700);
    await tap('[data-row4] [data-row-draw]', 700);
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 620, id: 7 }] });
    for (let i = 1; i <= 4; i += 1) await app.cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200 + i * 6, y: 620, id: 7 }] });
    await pen(path10(70, 260));
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(500);
    const s9 = await strokesNow(), pen9 = await inkAt(path10(70, 260)), hand9 = await inkAt([[206, 620], [212, 620], [218, 620]]);
    ok('I9 a resting hand, then the pen: the pen\'s line is drawn and kept, the hand\'s is dropped', s9.length === 1 && s9[0].n >= 5 && pen9 >= 8 && hand9 === 0, { s9, pen9, hand9 });
    await finger(path10(70, 420));
    // her pen goes away from the glass (an emulated pen never leaves by itself: it is taken off the sheet, as a real one leaves its reach); while it hovers the sheet is held, so her resting hand cannot move it (MOBILE-B, Dec 27)
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 4, y: 4, pointerType: 'pen' }); await sleep(250);
    const s10 = await strokesNow(), pan = await js("getComputedStyle(document.querySelector('.mc-sheet4')).touchAction");
    await tap('[data-draw-stop]', 500);
    await tap('[data-row4] [data-row-draw]', 600);
    await finger(path10(70, 520));
    const s11 = await strokesNow();
    ok('I10 once the pen has drawn, only the pen draws and her finger moves the sheet, until Draw is pressed again', s10.length === 1 && pan === 'pan-y' && s11.length === 2, { s10: s10.length, pan, s11: s11.length });

    async function frameShot(name) { writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64')); }
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-INK VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
